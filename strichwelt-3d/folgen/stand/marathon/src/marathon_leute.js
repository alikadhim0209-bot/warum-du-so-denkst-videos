// Folge "marathon": Besetzung, Hosen, Startnummern, Fingerhaende und das Laufen mit festgesetzten Fuessen
import * as THREE from 'three';
import { LOOKS, variante, Figur, mische, posenspur, redet, SCHRITT, Ding } from './figur.js';
import { TUSCHE, flaeche, kreis, linie, pinsel, farbe, verlauf, heller, dunkler, gelenk, gliedweg, schlauch, text } from './figur_mal.js';
import { BEIN, ARM } from './figur_posen.js';
const V = THREE.Vector3, PI = Math.PI, S_ = Math.sin;
export { TUSCHE, flaeche, kreis, linie, pinsel, farbe, text };
export { LOOKS, variante, Figur, mische, posenspur, redet, SCHRITT, Ding };
// ---------- Besetzung (Anschlussliste: Nummer, Hemd, Hose) ----------
const G = (augen, brauen, mund) => ({ augen, brauen, mund });
export const FELIX = variante(LOOKS.dale, { nummer: 3, hosef: '#7a6242', guertel: '#3a2a1e', schuhfarbe: '#5a3520', saat: 0.4, gesicht: G('offen', 'hoch', 'laecheln') });
export const FRED = { haar: 'slick', haarfarbe: '#b9742c', kleidung: 'tshirt', farbe: '#2f6fc4', streifen: '#f4f1e6', hose: '#f4f1e6', guertel: null, nummer: 7, hosef: '#f4f1e6', bis: 0.34, saat: 1.3, gesicht: G('halb', 'frech', 'grinsen') };
export const TOM = { haar: 'seite', haarfarbe: '#6a4022', kleidung: 'tshirt', farbe: '#e9dfc4', streifen: '#7fa889', hose: '#5f7f9a', guertel: null, nummer: 20, hosef: '#5f7f9a', bis: 0.34, saat: 2.2, gesicht: G('muede', 'traurig', 'wellig') };
const muetze = (f, rand = '#2a2026') => (c, K) => { const w = K.lw, d = S_(K.gier); flaeche(c, [[-1.02, -0.5], [-1.14, -0.95], [-0.7, -1.28], [0.1, -1.34], [0.8, -1.22], [1.16, -0.9], [1.0, -0.5], [0, -0.42]], f, w, { ecke: 1 }); if (Math.cos(K.gier) > 0) flaeche(c, [[-0.8 + d * 0.5, -0.5], [d * 0.6, -0.42], [0.8 + d * 0.5, -0.5], [0.66 + d * 0.8, -0.26], [d * 0.9, -0.18], [-0.66 + d * 0.8, -0.26]], rand, w, { ecke: 0.9 }); };
const melone = (f = '#3a3038', band = '#15101a') => (c, K) => { const w = K.lw; kreis(c, 0, -0.66, 1.22, f, 0.17, w); flaeche(c, [[-0.82, -0.68], [-0.84, -1.05], [-0.5, -1.42], [0, -1.5], [0.5, -1.42], [0.84, -1.05], [0.82, -0.68], [0, -0.58]], f, w, { ecke: 1 }); linie(c, [[-0.81, -0.78], [0, -0.67], [0.81, -0.78]], 0.17, band); };
const damenhut = (f = '#f2e2cf', blume = '#d8434f') => (c, K) => { const w = K.lw; kreis(c, 0, -0.72, 1.5, f, 0.24, w); flaeche(c, [[-0.72, -0.76], [-0.66, -1.2], [0, -1.36], [0.66, -1.2], [0.72, -0.76], [0, -0.66]], heller(f, 0.2), w, { ecke: 0.9 }); for (const [x, y, r] of [[-0.5, -0.9, 0.2], [-0.2, -0.98, 0.17], [0.55, -0.92, 0.15]]) kreis(c, x, y, r, blume, r, w * 0.7); };
export const HUTE = { muetze, melone, damenhut };
export const WERFER = { haar: 'glatze', haarfarbe: '#6a3a20', kleidung: 'tshirt', farbe: '#d9a441', hose: '#3c4a66', guertel: '#2a2026', hosef: '#3c4a66', bis: 0.36, bart: 'voll', bartfarbe: '#7a4020', groesse: 1.5, bein: 0.92, statur: { breit: 1.45, bauch: 0.1, schulter: 0.35 }, saat: 2.7, gesicht: G('gross', 'traurig', 'zu') };
export const CHEF = { haar: 'glatze', haarfarbe: '#8a8088', kleidung: 'anzug', farbe: '#2f3550', hose: '#2f3550', innen: '#f6f0e2', krawatte: '#b3262e', bart: 'schnauzer', bartfarbe: '#8a8088', hut: { art: 'zylinder', farbe: '#211d2a' }, statur: { breit: 1.4, bauch: 0.5 }, groesse: 1.08, saat: 1.9, gesicht: G('halb', 'streng', 'zu') };
export const OMA = variante(LOOKS.oma, { gesicht: G('strahlend', 'hoch', 'laecheln') });
export const FAHRER = { haar: 'kurz', haarfarbe: '#4a3328', kleidung: 'anzug', farbe: '#7a6a52', hose: '#5a4c3a', innen: '#efe6d2', bart: 'schnauzer', bartfarbe: '#4a3328', hut: { art: muetze('#5c5040', '#2a231c') }, saat: 0.9, gesicht: G('offen', 'normal', 'zu') };
export const TOCHTER = { haar: 'lang', haarfarbe: '#8a4a22', kleidung: 'kleid', farbe: '#f6ead4', wimpern: true, hut: { art: damenhut('#fbf3e2', '#3f86c9') }, groesse: 0.97, saat: 1.6, gesicht: G('strahlend', 'hoch', 'laecheln') };
export const HELFER1 = { haar: 'kurz', haarfarbe: '#2c2024', kleidung: 'hemd', farbe: '#fbf8f2', knoepfe: 3, hose: '#3b3a48', hosentraeger: 1, bart: 'schnauzer', bartfarbe: '#2c2024', hut: { art: melone() }, saat: 0.7, gesicht: G('offen', 'streng', 'zu') };
export const HELFER2 = { haar: 'seite', haarfarbe: '#9a5b2e', kleidung: 'hemd', farbe: '#e6dcc0', knoepfe: 3, hose: '#6a5a4a', hut: { art: muetze('#8a7a5c', '#3a3024') }, statur: { breit: 1.1, bauch: 0.15 }, saat: 2.4, gesicht: G('offen', 'hoch', 'zu') };
export const SPIELER = [
  { haar: 'slick', haarfarbe: '#1f1a20', kleidung: 'anzug', farbe: '#5a2f3c', hose: '#3a2430', innen: '#f2e6cc', krawatte: '#e0b040', bart: 'schnauzer', bartfarbe: '#1f1a20', hut: { art: melone('#4a2630', '#20121a') }, saat: 0.6, gesicht: G('halb', 'frech', 'grinsen') },
  { haar: 'kurz', haarfarbe: '#8a4a22', kleidung: 'anzug', farbe: '#3f5f4a', hose: '#2c3e34', innen: '#f2e6cc', krawatte: '#a63a2a', hut: { art: melone('#2f4638', '#16221c') }, statur: { breit: 1.2, bauch: 0.3 }, saat: 1.8, gesicht: G('strahlend', 'hoch', 'grinsen') },
  { haar: 'glatze', haarfarbe: '#6a6068', kleidung: 'hemd', farbe: '#d8c49a', hose: '#4a4458', knoepfe: 3, hut: { art: muetze('#6a5a48', '#2c241e') }, bart: 'stoppel', groesse: 1.05, saat: 2.9, gesicht: G('halb', 'skeptisch', 'schief') }];
// Die uebrigen Laeufer: gedeckte Farben, jeder mit eigener Nummer, Groesse, Frisur
const HF = ['#3a2a22', '#8a4a22', '#c9a04a', '#1f1714', '#6a4a34', '#a8562a', '#5a5058'], HA = ['kurz', 'seite', 'lockig', 'slick', 'kurz', 'zottel', 'glatze', 'grau'], TR = ['#efe7d4', '#d9c9a0', '#a9bccb', '#c98f5a', '#9fb08a', '#e4d4c6', '#8fa2b8', '#cdb07a'], ST = [null, '#7a4a3a', null, '#3f5a7a', null, '#5f7f5a', null, '#8a3f3a'], HO = ['#f0eadc', '#4a5068', '#e6dcc4', '#3f4a42', '#d8ccb0', '#5a4438'];
const MI = ['offen', 'halb', 'offen', 'muede', 'gekniffen', 'offen'], MU = ['o', 'zaehne', 'wellig', 'offen', 'zu', 'schief'];
export const NUMMERN = Array.from({ length: 32 }, (_, i) => i + 1);
export const LAEUFER = NUMMERN.filter((n) => ![3, 7, 20].includes(n)).map((n, i) => ({ haar: HA[(i * 5 + 1) % 8], haarfarbe: HF[(i * 3) % 7], kleidung: 'tshirt', farbe: TR[(i * 3 + 1) % 8], streifen: ST[(i * 5) % 8], hose: HO[(i * 7) % 6], hosef: HO[(i * 7) % 6], guertel: null, bis: 0.3 + 0.06 * ((i * 3) % 3), nummer: n, bart: [null, 'schnauzer', null, null, 'voll', null, 'schnauzer'][(i * 2) % 7], bartfarbe: HF[(i * 3) % 7], groesse: 0.92 + ((i * 37) % 17) / 100, bein: 0.97 + ((i * 23) % 13) / 100, statur: { breit: 0.9 + ((i * 11) % 9) / 40 }, hut: i % 6 === 2 ? { art: muetze('#f0e8d4', '#b8ac90') } : null, saat: (i * 1.31) % 3, gesicht: G(MI[i % 6], i % 3 ? 'normal' : 'traurig', MU[(i * 5) % 6]) }));
export const nr = (n) => (n === 3 ? FELIX : n === 7 ? FRED : n === 20 ? TOM : LAEUFER.find((l) => l.nummer === n));
// Zuschauer 1904
export const PUBLIKUM = [
  { haar: 'kurz', haarfarbe: '#3a2a22', kleidung: 'anzug', farbe: '#b8945c', hose: '#8a6c44', innen: '#f2ead8', krawatte: '#3a5a7a', bart: 'schnauzer', hut: { art: melone('#8a6a48', '#3a281a') } },
  { haar: 'lang', haarfarbe: '#8a5a32', kleidung: 'kleid', farbe: '#e8d2c2', wimpern: true, hut: { art: damenhut('#f4e8d2', '#c9485a') } },
  { haar: 'seite', haarfarbe: '#c9a04a', kleidung: 'hemd', farbe: '#f4efe2', hose: '#6a7a8a', knoepfe: 3, hut: { art: 'stroh', band: '#2f5f9a' } },
  { haar: 'kurz', haarfarbe: '#8a8088', kleidung: 'anzug', farbe: '#5f7fa8', hose: '#4a5f80', innen: '#f2ead8', krawatte: '#8a2f34', bart: 'voll', bartfarbe: '#a8a0a4', hut: { art: 'zylinder', farbe: '#4a4458' } },
  { haar: 'lang', haarfarbe: '#3a2420', kleidung: 'kleid', farbe: '#7f9db8', wimpern: true, hut: { art: damenhut('#dfe6ea', '#e0b040') } },
  { haar: 'zottel', haarfarbe: '#a8562a', kleidung: 'hemd', farbe: '#c9b084', hose: '#5a4a3c', hut: { art: muetze('#7a6a50', '#3a3024') }, groesse: 0.78 },
  { haar: 'dutt', haarfarbe: '#cfcbca', kleidung: 'kleid', farbe: '#9a7f9c', wimpern: true, hut: { art: damenhut('#e6dcea', '#7a5a9a') } },
  { haar: 'slick', haarfarbe: '#1f1714', kleidung: 'anzug', farbe: '#a8957a', hose: '#8a785e', innen: '#fbf6ea', krawatte: '#3f6a4a', bart: 'schnauzer', bartfarbe: '#1f1714', hut: { art: 'stroh', band: '#3f6a4a' } },
  { haar: 'pferdeschwanz', haarfarbe: '#d8a24a', kleidung: 'kleid', farbe: '#dcb45a', wimpern: true, groesse: 0.74 },
  { haar: 'kurz', haarfarbe: '#5a3a26', kleidung: 'hemd', farbe: '#dfe6ea', hose: '#4a5060', knoepfe: 3, bart: 'schnauzer', bartfarbe: '#5a3a26', hut: { art: muetze('#4f5a6a', '#242a34') } },
  { haar: 'lang', haarfarbe: '#a8562a', kleidung: 'kleid', farbe: '#a9bf94', wimpern: true, hut: { art: damenhut('#f2ecd8', '#5f8f5a') } },
  { haar: 'glatze', haarfarbe: '#6a5a50', kleidung: 'anzug', farbe: '#a85a48', hose: '#7a4034', innen: '#f2ead8', krawatte: '#2f3550', hut: { art: melone('#9a7450', '#4a3020') }, statur: { breit: 1.2, bauch: 0.25 } },
].map((l, i) => ({ saat: (i * 0.83) % 3, gesicht: G('offen', 'hoch', 'laecheln'), ...l }));
// ---------- Zeichnungen ueber der Figur ----------
const P = (p) => [p[0], -p[1]];
const beinweg = (S, k, bein = 1) => { const fu = [S['f' + k][0], S['f' + k][1] + 0.075]; return gliedweg(P(S['b' + k]), P(gelenk(S['b' + k], fu, BEIN * bein, S['k' + k])), P(fu), 0.34); };
// Hose ueber beiden Beinen: bis = Anteil der Beinlaenge (0.95 lang, 0.4 kurz); fransen = frisch abgeschnitten; je Seite verschieden moeglich
export const hose = (c, S, L, { f, bis = 0.4, fransen = 0, bein = 1, dreh = 0 } = {}) => {
  const nah = dreh > 0 ? 'l' : 'r';
  for (const k of nah === 'l' ? ['r', 'l'] : ['l', 'r']) { const b = typeof bis === 'object' ? bis[k] : bis, fr = typeof fransen === 'object' ? fransen[k] : fransen, Q0 = beinweg(S, k, bein), w = L.lw || 0.05;
    let su = 0; const D = [0]; for (let i = 1; i < Q0.length; i++) D.push((su += Math.hypot(Q0[i][0] - Q0[i - 1][0], Q0[i][1] - Q0[i - 1][1]))); const Q = [], N = 15, at = (s) => { let i = 1; while (i < D.length - 1 && D[i] < s) i++; const u = (s - D[i - 1]) / (D[i] - D[i - 1] || 1); return [Q0[i - 1][0] + (Q0[i][0] - Q0[i - 1][0]) * u, Q0[i - 1][1] + (Q0[i][1] - Q0[i - 1][1]) * u]; }; for (let i = 0; i <= N; i++) Q.push(at((su * b * i) / N));
    const A = [], B = []; Q.forEach((p, i) => { const a = Q[Math.max(0, i - 1)], e = Q[Math.min(N, i + 1)], l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, d = b > 0.7 ? 0.215 - 0.045 * (i / N) + 0.02 * (i > N - 2 ? 1 : 0) : 0.215 + 0.03 * (i / N); A.push([p[0] - ((e[1] - a[1]) / l) * d, p[1] + ((e[0] - a[0]) / l) * d]); B.push([p[0] + ((e[1] - a[1]) / l) * d, p[1] - ((e[0] - a[0]) / l) * d]); });
    const r = (x) => x.filter((_, i) => i % 3 === 0 || i === N), e0 = A[N], e1 = B[N], ri = [(Q[N][0] - Q[N - 1][0]) * 3, (Q[N][1] - Q[N - 1][1]) * 3], ll = Math.hypot(...ri) || 1, Z = [];
    if (fr) for (let i = 1; i < 7; i++) { const u = i / 7, h = (i % 2 ? 0.1 : -0.015) + 0.02 * S_(i * 5.3 + (k === 'l' ? 2 : 0)); Z.push([e0[0] + (e1[0] - e0[0]) * u + (ri[0] / ll) * h, e0[1] + (e1[1] - e0[1]) * u + (ri[1] / ll) * h]); }
    flaeche(c, [...r(A), ...Z, ...r(B).reverse()], f, w, { ecke: 0.35 }); pinsel(c, Q.slice(2, N - 1), 0.03, dunkler(f, 0.4), { a: 0.55 }); if (b > 0.7) linie(c, [A[N - 1], B[N - 1]], 0.02, dunkler(f, 0.45), 0.8); } };
// Startnummer auf der Brust (und auf dem Ruecken); d = Koerperdrehung
export const nummer = (c, S, L, n, d) => { const co = Math.cos(d), hint = co < 0, sx = Math.abs(co); if (sx < 0.16) return; const x = 0.56 * S_(d) * (hint ? -1 : 1) * (hint ? -1 : 1), w = L.lw || 0.05; c.save(); c.translate(S.h[0], -S.h[1]); c.rotate(S.neig); c.translate(x, -1.06); c.scale(Math.max(0.24, sx), 1); flaeche(c, [[-0.44, -0.31], [0.44, -0.31], [0.44, 0.31], [-0.44, 0.31]], '#fffdf4', w * 0.8, { ecke: 0.1 }); text(c, String(n), 0, 0.0, 0.46, '#231621', { breit: 0.72 }); c.restore(); };
// Arm vor Hemd und Nummer noch einmal (die Nummer wird zuletzt gemalt)
export const armvor = (c, S, L, k, seite = 1) => { const s = P(S['s' + k]), h = P(S['h' + k]), K = gelenk(S['s' + k], S['h' + k], ARM * (S['al' + k] || 1), S['e' + k]), Q = gliedweg(s, P(K), h, 0.42); schlauch(c, Q, 0.127, { seite, glanzstaerke: 0.4 }); kreis(c, h[0], h[1], 0.147, TUSCHE, 0.144); if (L.gross > 90) pinsel(c, [[h[0] - 0.09, h[1] - 0.02], [h[0] - 0.05, h[1] - 0.08], [h[0] + 0.02, h[1] - 0.1]], 0.02, '#efe4e8', { a: 0.8, spitz: [0.3, 0.3] }); };
// Fingerhand: Daumen vorn, vier Finger dahinter. teil 'hinten' malt nur die Finger, 'vorn' nur den Daumen, sonst beides
const RAND = '#c9aab6', FG = (c, x0, y0, x1, y1, d) => { for (const [f, b] of [[RAND, d + 0.034], [TUSCHE, d]]) { c.lineCap = 'round'; c.strokeStyle = farbe(f); c.lineWidth = b; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } };
export const finger = (c, S, k, { w = 0, sp = k === 'r' ? -1 : 1, g = 1, ding, b = 0.16 } = {}) => { const p = S['h' + k]; if (!p) return; c.save(); c.translate(p[0], -p[1]); c.rotate(w); c.scale(sp * g, g);
  for (let i = 0; i < 4; i++) FG(c, -0.04, -0.13 + i * 0.088, b + 0.06 - 0.02 * Math.abs(i - 1.3), -0.14 + i * 0.094, 0.078);
  if (ding) { c.save(); c.translate(b * 0.5, 0); c.scale(sp / g, 1 / g); ding(c); c.restore(); }
  FG(c, -0.07, 0.07, 0.04, 0.0, 0.11); FG(c, 0.04, 0.0, b * 0.5 + 0.06, -0.06, 0.095); c.restore(); };
// kleine Dinge fuer die Hand (Einheit Kopfradius, Ursprung im Griff)
export const DINGE = {
  brief: (c) => { c.rotate(-0.1); flaeche(c, [[-0.1, -0.24], [0.62, -0.24], [0.62, 0.24], [-0.1, 0.24]], '#fbf4e2', 0.035, { ecke: 0.1 }); linie(c, [[-0.1, -0.24], [0.26, 0.05], [0.62, -0.24]], 0.025, '#a8987c'); kreis(c, 0.26, 0.05, 0.07, '#c2263a', 0.07, 0.018); },
  schere: (o = 0.3) => (c) => { for (const s of [-1, 1]) { c.save(); c.rotate(s * o * 0.5); linie(c, [[0, 0], [0.62, 0]], 0.085); linie(c, [[0, 0], [0.6, 0]], 0.05, '#dfe5ea'); c.beginPath(); c.ellipse(-0.17, s * 0.1, 0.12, 0.09, 0.3 * s, 0, 7); c.strokeStyle = farbe(TUSCHE); c.lineWidth = 0.09; c.stroke(); c.strokeStyle = farbe('#c9a040'); c.lineWidth = 0.05; c.stroke(); c.restore(); } kreis(c, 0, 0, 0.045, '#8a93a0', 0.045, 0.015); },
  glas: (u = 0.8) => (c) => { const h = 0.78; flaeche(c, [[-0.2, -h * 0.65], [0.2, -h * 0.65], [0.16, h * 0.35], [-0.16, h * 0.35]], 'rgba(214,236,246,.55)', 0.035, { ecke: 0.15 }); const y = h * 0.33 - (h * 0.92) * u; c.fillStyle = farbe('#7fc4e6', 0.85); c.beginPath(); c.moveTo(-0.185, y); c.lineTo(0.185, y); c.lineTo(0.145, h * 0.33); c.lineTo(-0.145, h * 0.33); c.fill(); for (const [x, yy, r] of [[-0.07, y + 0.08, 0.3], [0.07, y + 0.13, -0.2], [-0.02, y + 0.23, 0.6]]) { c.save(); c.translate(x, yy); c.rotate(r); c.fillStyle = farbe('#f4fbff', 0.9); c.fillRect(-0.055, -0.055, 0.11, 0.11); c.strokeStyle = farbe('#5a9ab8'); c.lineWidth = 0.014; c.strokeRect(-0.055, -0.055, 0.11, 0.11); c.restore(); } },
  apfel: (biss = 0, f = '#d8302a') => (c) => { kreis(c, 0, 0, 0.21, f, 0.2, 0.035); linie(c, [[0, -0.18], [0.04, -0.3]], 0.04, '#4a2f1e'); flaeche(c, [[0.04, -0.27], [0.17, -0.34], [0.2, -0.24]], '#5f9a3a', 0.018); if (biss) { c.save(); c.beginPath(); c.arc(0.19, 0, 0.11 + 0.05 * biss, 0, 7); c.fillStyle = farbe('#fdf2cf'); c.fill(); c.lineWidth = 0.025; c.strokeStyle = farbe(TUSCHE); c.stroke(); c.restore(); } },
  pfirsich: (c) => { kreis(c, 0, 0, 0.2, '#f2a24a', 0.19, 0.032); pinsel(c, [[-0.02, -0.17], [-0.08, 0], [-0.01, 0.17]], 0.03, '#c8602c'); flaeche(c, [[0.0, -0.18], [0.16, -0.28], [0.2, -0.18]], '#6fa23a', 0.016); },
  buch: (c) => { flaeche(c, [[-0.06, -0.34], [0.5, -0.34], [0.5, 0.34], [-0.06, 0.34]], '#f6eeda', 0.035, { ecke: 0.1 }); for (let i = 0; i < 5; i++) linie(c, [[0.04, -0.2 + i * 0.1], [0.38 - 0.06 * (i % 2), -0.2 + i * 0.1]], 0.016, '#6a6070'); linie(c, [[-0.06, -0.34], [-0.06, 0.34]], 0.07, '#7a2f2a'); },
  pokal: (c) => { flaeche(c, [[-0.3, -0.5], [0.3, -0.5], [0.2, -0.05], [0.06, 0.08], [0.06, 0.25], [-0.06, 0.25], [-0.06, 0.08], [-0.2, -0.05]], '#f0bf3a', 0.035, { ecke: 0.5 }); flaeche(c, [[-0.2, 0.25], [0.2, 0.25], [0.2, 0.36], [-0.2, 0.36]], '#5a3a26', 0.03, { ecke: 0.2 }); },
};
export const malFlasche = (c) => { flaeche(c, [[-0.13, -0.1], [-0.05, -0.28], [-0.05, -0.5], [0.05, -0.5], [0.05, -0.28], [0.13, -0.1], [0.13, 0.42], [-0.13, 0.42]], '#4f7a4a', 0.035, { ecke: 0.3 }); flaeche(c, [[-0.12, 0.02], [0.12, 0.02], [0.12, 0.26], [-0.12, 0.26]], '#f2e6c8', 0.02, { ecke: 0.1 }); flaeche(c, [[-0.05, -0.58], [0.05, -0.58], [0.05, -0.49], [-0.05, -0.49]], '#b98a54', 0.022); };
// ---------- Gehen und Rennen: der Fuss bleibt in der Welt stehen, bis der Koerper vorbei ist ----------
// weg(s) -> [x, z]; s = gelaufene Meter. lang = Meter je Doppelschritt, auf = Anteil am Boden
export const ART = { rennt: { lang: 1.72, auf: 0.34, hub: 0.3, spur: 0.07 }, geht: { lang: 1.0, auf: 0.6, hub: 0.085, spur: 0.085 }, wankt: { lang: 0.72, auf: 0.64, hub: 0.05, spur: 0.13 } };
const ein = (a) => a - Math.floor(a), ss = (u) => u * u * (3 - 2 * u);
export function schritte({ weg, s, art = 'rennt', lang, auf, hub, ph = 0, gr = 1, boden = 0, r, spur }, cam) {
  const A = ART[art], L = (lang ?? A.lang) * gr, st = auf ?? A.auf, hb = (hub ?? A.hub) * gr, sp = (spur ?? A.spur) * gr, p0 = weg(s), pa = weg(s - 0.05), pb = weg(s + 0.05), dx = pb[0] - pa[0], dz = pb[1] - pa[1], dl = Math.hypot(dx, dz) || 1, ri = r ?? Math.atan2(-dz, dx), F = [dx / dl, dz / dl];
  const c = cam.getWorldPosition(new V()), W = new V(c.x - p0[0], 0, c.z - p0[1]).normalize(), R = new V(W.z, 0, -W.x), fW = F[0] * W.x + F[1] * W.z, fR = F[0] * R.x + F[1] * R.z, rueck = fW < -0.5, dir = fR < 0 ? -1 : 1;
  // koerperlich rechte Spur (a) und linke; a ist im Bild rechts, solange er zu uns schaut
  const seite = (q) => { const x = fW * R.x - fR * W.x, z = fW * R.z - fR * W.z; return [x * q, z * q]; }, fuss = {}, lauf = ein(s / L + ph);
  for (const [q, off] of [[1, 0], [-1, 0.5]]) { const k = (q > 0) !== rueck ? 'r' : 'l', u0 = ein(lauf + off), m = seite(q * sp); let w, y = 0;
    if (u0 < st) w = s + L * (st / 2 - u0); else { const u = (u0 - st) / (1 - st); w = s - (L * st) / 2 + L * st * ss(Math.min(1, u * 1.04)); y = hb * Math.pow(S_(PI * Math.min(1, u)), 0.9) * (1.25 - 0.75 * u); }
    const g = weg(w), bd = typeof boden === 'function' ? boden(g[0], g[1]) : boden; fuss[k] = new V(g[0] + m[0], bd + y, g[1] + m[1]); fuss[k + 'u'] = u0; }
  const ph1 = dir < 0 ? fuss.lu : fuss.ru, a = ph1 * 2 * PI, si = Math.abs(S_(a)), dy = art === 'rennt' ? (0.085 - 0.13 * si) * gr : 0;
  // Fuss nicht unter die Figurenebene rutschen lassen (Blick von vorn), dann die Huefthoehe herausrechnen
  const hand = {}, bd0 = typeof boden === 'function' ? boden(p0[0], p0[1]) : boden, dk = Math.atan2(fR, fW), cd = Math.abs(Math.cos(dk)), sd = S_(dk);
  for (const k of ['r', 'l']) { const f = fuss[k], n0 = (c.x - p0[0]) * W.x + (c.z - p0[1]) * W.z, n1 = (c.x - f.x) * W.x + (c.z - f.z) * W.z, kk = n0 / (n1 || 1), py = c.y + (f.y - c.y) * kk; if (py < bd0) f.y = c.y + (bd0 - c.y) / kk; f.y -= dy;
    const u = fuss[k + 'u'] * 2 * PI, w = art === 'rennt' ? 1 : 0.5, vor = (0.06 - 0.25 * w * Math.cos(u)) , e = k === 'r' ? 1 : -1; hand[k] = [(e * (0.1 + 0.25 * cd) + vor * sd) * gr, (art === 'rennt' ? 0.87 - 0.1 * Math.cos(u) * (0.4 + 0.6 * Math.abs(sd)) - 0.07 * Math.cos(u) * cd : 0.74 - 0.03 * Math.cos(u)) * gr]; }
  return { x: p0[0], z: p0[1], r: ri, pose: { haltung: art === 'rennt' ? 'rennt' : 'geht', laufphase: ph1, nach: ri, hand: { r: hand.r, l: hand.l }, fuss: { r: fuss.r, l: fuss.l }, versatz: [0, dy] }, auftritt: lauf };
}
export const gerade = (x0, z0, r = 0) => { const c = Math.cos(r), s = -Math.sin(r); return (w) => [x0 + c * w, z0 + s * w]; };
// Koerperdrehung wie in figur.js
export const koerper = (pose, x, z, cam) => { let phi; if (pose.nach !== undefined) { const c = cam.getWorldPosition(new V()), W = new V(c.x - x, 0, c.z - z).normalize(), R = new V(W.z, 0, -W.x), n = pose.nach, d = n?.isVector3 ? new V(n.x - x, 0, n.z - z) : Array.isArray(n) ? new V(n[0] - x, 0, n[2] - z) : new V(Math.cos(n), 0, -Math.sin(n)); phi = Math.atan2(d.dot(R), d.dot(W)); const g = (Math.abs(phi) * 180) / PI, K = [[0, 0], [40, 36], [90, 58], [118, 68], [142, 128], [180, 180]]; let i = 0; while (i < 4 && K[i + 1][0] < g) i++; return Math.sign(phi || 1) * ((K[i][1] + ((K[i + 1][1] - K[i][1]) * (g - K[i][0])) / (K[i + 1][0] - K[i][0])) * PI) / 180 * 0.92; }
  const v = pose.koerper !== undefined ? pose.koerper * 1.05 : (pose.richtung ?? ({ geht: 1, rennt: 1, sitztamsteuer: 1, kniet: 1, sitztboden: 1, liegt: 1, liegtlaessig: 1, schleicht: 1 })[pose.haltung] ?? 0) * 0.62; return pose.hinten ? PI - v : v; };
// umgestuelpte Hosentasche, knurrender Bauch, grosses Blatt als Schirm
export const taschenfutter = (c, x, y, q, u) => { if (u <= 0) return; flaeche(c, [[x - 0.1 * q, y - 0.1], [x + 0.12 * q, y - 0.06], [x + (0.14 + 0.2 * u) * q, y + 0.38 * u], [x + 0.02 * q, y + 0.44 * u], [x - 0.08 * q, y + 0.16]], '#fbf6ea', 0.035, { ecke: 0.5 }); };
export const knurr = (c, x, y, k, t) => { if (k < 0.05) return; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const d = 0.85 + i * 0.24 + 0.1 * k, P = []; for (let j = 0; j <= 8; j++) { const a = -0.55 + (j / 8) * 1.1; P.push([x + s * d * Math.cos(a) + s * 0.04 * S_(j * 2.4 + t * 30), y + d * 0.8 * S_(a)]); } linie(c, P, 0.1, TUSCHE, k); linie(c, P, 0.05, '#ffd23a', k); } };
export const grossblatt = (c, x, y) => { c.save(); c.translate(x, y); linie(c, [[0, 0.3], [-0.05, -0.5], [-0.35, -0.95]], 0.13); linie(c, [[0, 0.3], [-0.05, -0.5], [-0.35, -0.95]], 0.07, '#5f9a3a'); flaeche(c, [[-3.5, -0.35], [-2.9, -1.05], [-1.6, -1.5], [-0.3, -1.45], [0.9, -1.0], [1.5, -0.3], [0.6, -0.62], [-0.4, -0.85], [-1.7, -0.85], [-2.8, -0.55]], '#4f8f34', 0.06, { ecke: 0.9 }); linie(c, [[-3.3, -0.45], [-1.6, -1.15], [0.1, -1.1], [1.35, -0.4]], 0.05, '#2f5f20'); c.restore(); };
