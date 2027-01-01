// Bild 7: die Faust, die in die Kamera schiesst. Gross und von vorn ueber das 3D-Bild gezeichnet (Bildpunkte 1080 x 1920), sie startet genau an der Hand der Figur.
import { klemm, weich } from './folge.js';
const D = '#1b1019';
const rr = (x, X, Y, B, H, r) => { x.beginPath(); x.roundRect(X, Y, B, H, r); };
function finger(x, X, Y, B, H, L) { // ein eingeklappter Finger von vorn: Knoechel oben, Fingerglied zu uns
  rr(x, X - 0.014, Y - 0.014, B + 0.028, H + 0.028, 0.1); x.fillStyle = '#c3a3b0'; x.fill(); rr(x, X, Y, B, H, 0.09); const q = x.createLinearGradient(X, Y, X + B * 0.5, Y + H); q.addColorStop(0, '#7f6270'); q.addColorStop(0.28, '#553e4b'); q.addColorStop(0.75, '#2d1d29'); q.addColorStop(1, '#1f131d'); x.fillStyle = q; x.fill();
  x.fillStyle = 'rgba(255,236,240,.5)'; rr(x, X + B * 0.16, Y + 0.045, B * 0.42, 0.03, 0.015); x.fill(); x.strokeStyle = 'rgba(20,10,18,.75)'; x.lineWidth = 0.012; x.lineCap = 'round'; for (const k of [0.3, 0.345]) { x.beginPath(); x.moveTo(X + B * 0.22, Y + H * k); x.quadraticCurveTo(X + B * 0.5, Y + H * (k + 0.03), X + B * 0.78, Y + H * k); x.stroke(); }
}
export function faust(x, mx, my, s, dreh) {
  x.save(); x.translate(mx, my); x.rotate(dreh); x.scale(s, s); x.fillStyle = D; x.beginPath(); x.ellipse(0, 0.02, 0.535, 0.46, 0, 0, 7); x.fill();
  rr(x, -0.5, -0.33, 1, 0.74, 0.26); x.fillStyle = '#3a2733'; x.fill(); x.lineWidth = 0.03; x.strokeStyle = D; x.stroke();
  for (const [X, Y, H] of [[-0.49, -0.3, 0.5], [-0.245, -0.37, 0.56], [0.0, -0.38, 0.56], [0.245, -0.31, 0.5]]) finger(x, X, Y, 0.235, H);
  // Daumen liegt quer vor den Fingern
  const d = (w, f) => { x.beginPath(); x.moveTo(-0.44, 0.2); x.quadraticCurveTo(-0.3, 0.3, 0.13, 0.245); x.lineWidth = w; x.lineCap = 'round'; x.strokeStyle = f; x.stroke(); }; d(0.25, '#c3a3b0'); d(0.222, '#33222e'); x.save(); x.translate(0, -0.035); d(0.1, '#5c4452'); x.restore(); rr(x, 0.085, 0.155, 0.13, 0.13, 0.06); x.fillStyle = '#8d707e'; x.fill(); x.fillStyle = 'rgba(255,240,244,.6)'; rr(x, 0.11, 0.17, 0.06, 0.025, 0.012); x.fill();
  x.restore();
}
const zack = (x, mx, my, r0, r1, n, w, f) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n + w, r = i % 2 ? r0 : r1 * (0.82 + 0.18 * Math.sin(i * 5.3)); x[i ? 'lineTo' : 'moveTo'](mx + Math.cos(a) * r, my + Math.sin(a) * r * 1.1); } x.closePath(); x.fillStyle = f; x.fill(); };
// von: [x, y] Hand und schulter: [x, y] der Figur im Bild, r: Kopfradius im Bild
export function schlagbild(x, u, e, von, schulter, r) {
  const a = e - 0.15; if (u < a) return; const p = klemm((u - a) / 0.15), q = Math.max(0, u - e), nah = 1 / (1 - 0.915 * p ** 1.25), s0 = r * 0.42, s = s0 + (1010 - s0) * ((nah - 1) / (1 / 0.085 - 1)), mitt = (s - s0) / (1010 - s0);
  // 1. Aufprall: platt an die Scheibe gestaucht, federt zurueck. 2. ab 0,42 s drueckt sie langsam weiter auf uns zu
  const platt = q > 0 ? 0.4 * Math.exp(-q * 6.5) * Math.cos(q * 21) : 0, schub = q > 0.42 ? weich(0.42, 1.0, q) : 0, zu = 1 - 0.07 * weich(0.03, 0.3, q) + 0.3 * schub;
  const ruck = Math.exp(-q * 11) * (q > 0 ? 1 : 0), mx = von[0] + (540 - von[0]) * mitt ** 0.6 + 40 * ruck * Math.sin(q * 95), my = von[1] + (1120 - von[1]) * mitt ** 0.6 + 34 * ruck * Math.cos(q * 78) + 26 * schub;
  x.save();
  if (q > 0) { const g = 0.8 + 0.45 * (1 - Math.exp(-q * 14)) + 0.1 * Math.exp(-q * 7) * Math.sin(q * 27) + 0.1 * schub, w = q * 0.3; zack(x, mx, my, 560 * g, 800 * g, 15, 0.1 + w, '#1b1019'); zack(x, mx, my, 535 * g, 765 * g, 15, 0.1 + w, '#e2483a'); zack(x, mx, my, 480 * g, 665 * g, 15, 0.3 - w, '#ffc53a'); zack(x, mx, my, 430 * g, 560 * g, 15, 0.1 + w * 0.6, '#fff3cf'); }
  else { x.globalAlpha = p; x.strokeStyle = '#fff6e0'; x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const w = i * 2.4, r0 = 330 + 260 * ((i * 7) % 5) / 5, r1 = r0 + 340 * p; x.lineWidth = 5 + (i % 3) * 4; x.beginPath(); x.moveTo(mx + Math.cos(w) * r0, my + Math.sin(w) * r0 * 1.3); x.lineTo(mx + Math.cos(w) * r1, my + Math.sin(w) * r1 * 1.3); x.stroke(); } x.globalAlpha = 1; }
  x.save(); x.translate(mx, my); x.scale(1 + platt * 0.75, 1 - platt); faust(x, 0, 0, s * zu, -0.16 * (1 - mitt) - 0.05 + 0.04 * ruck * Math.sin(q * 60) + 0.045 * schub); x.restore();
  if (q > 0) { risse(x, q, schub); splitter(x, q); if (q < 0.04) { x.fillStyle = 'rgba(255,250,235,.3)'; x.fillRect(0, 0, 1080, 1920); } }
  x.restore();
}
// Risse in der "Kameralinse": wachsen vom Aufprall nach aussen, beim Druecken noch ein Stueck weiter und mit Querrissen
const RX = (i, j) => { const w = i * 0.4833 + 0.2 + 0.085 * Math.sin(i * 3.1 + j * 2.3), R = 400 + j * (125 + 22 * (i % 4)); return [540 + Math.cos(w) * R, 1120 + Math.sin(w) * R * 1.15]; };
function risse(x, q, schub) {
  const zug = (P, w) => { for (const [f, b, d] of [['rgba(30,18,28,.55)', w + 5, 3], ['rgba(255,255,255,.95)', w, 0]]) { x.strokeStyle = f; x.lineWidth = b; x.beginPath(); P.forEach(([X, Y], k) => x[k ? 'lineTo' : 'moveTo'](X + d, Y + d)); x.stroke(); } };
  x.lineJoin = 'miter'; x.lineCap = 'butt';
  for (let i = 0; i < 13; i++) { const v = 6 * (0.62 * (1 - Math.exp(-Math.max(0, q - 0.012 * (i % 4)) * 9)) + 0.38 * schub), P = [RX(i, 0)]; for (let j = 1; j <= 6 && v > j - 1; j++) { const A = RX(i, j - 1), B = RX(i, j), k = klemm(v - j + 1); P.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]); } if (P.length > 1) zug(P, 3.5 + (i % 3) * 1.8); }
  for (let i = 0; i < 13; i += 1) for (const [j, t0] of [[1, 0.14], [2, 0.5]]) { if ((i * 5 + j) % 3 === 0) continue; const k = klemm((q - t0 - 0.02 * (i % 5)) / 0.12), A = RX(i, j), B = RX(i + 1 > 12 ? 0 : i + 1, j); if (k > 0) zug([A, [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]], 2.6); }
}
// Drei Scherben loesen sich und fallen vor der Faust nach unten: [Start x, y, ab, Groesse, seitlich, Drehung, Form]
const SCHERBEN = [[215, 830, 0.43, 110, -70, 3.1, [[-0.7, -0.5], [0.5, -0.8], [0.75, 0.2], [-0.1, 0.95]]], [850, 760, 0.48, 130, 60, -2.5, [[-0.6, -0.75], [0.7, -0.35], [0.3, 0.9], [-0.55, 0.35]]], [700, 1180, 0.54, 92, 30, 3.9, [[-0.5, -0.8], [0.8, -0.1], [-0.2, 0.85]]]];
function splitter(x, q) {
  for (const [X, Y, ab, g, vx, dr, F] of SCHERBEN) { const z = q - ab; if (z < -0.1) continue; const f = Math.max(0, z), zitt = z < 0 ? 5 * Math.sin(z * 190) : 0;
    x.save(); x.globalAlpha = klemm((z + 0.1) / 0.06); x.translate(X + vx * f + zitt, Y - 60 * f + 5600 * f * f); x.rotate(dr * f); x.scale(g * (1 + 0.5 * f), g * (1 + 0.5 * f) * (1 - 0.35 * Math.abs(Math.sin(f * 5))));
    const weg = (dx, dy) => { x.beginPath(); F.forEach(([a, b], k) => x[k ? 'lineTo' : 'moveTo'](a + dx, b + dy)); x.closePath(); };
    weg(0.1, 0.12); x.fillStyle = 'rgba(25,14,24,.35)'; x.fill(); weg(0, 0); const v = x.createLinearGradient(-0.7, -0.7, 0.7, 0.8); v.addColorStop(0, '#f4fdff'); v.addColorStop(0.45, '#b9e2ee'); v.addColorStop(0.55, '#e8f8fc'); v.addColorStop(1, '#8cc4d6'); x.fillStyle = v; x.fill(); x.lineJoin = 'round'; x.lineWidth = 0.1; x.strokeStyle = '#1b1019'; x.stroke(); x.restore(); }
}
