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
  const a = e - 0.15; if (u < a) return; const p = klemm((u - a) / 0.15), q = Math.max(0, u - e), nah = 1 / (1 - 0.915 * p ** 1.25), s0 = r * 0.42, s = s0 + (1010 - s0) * ((nah - 1) / (1 / 0.085 - 1)), mitt = (s - s0) / (1010 - s0), zu = q > 0 ? 1 + 0.16 * Math.exp(-q * 9) * Math.cos(q * 42) - 0.05 * weich(0.3, 0.9, q) : 1;
  const ruck = Math.exp(-q * 8) * (q > 0 ? 1 : 0), mx = von[0] + (540 - von[0]) * mitt ** 0.6 + 46 * ruck * Math.sin(q * 95), my = von[1] + (1120 - von[1]) * mitt ** 0.6 + 38 * ruck * Math.cos(q * 78) + 10 * Math.sin(q * 9) * (1 - ruck);
  x.save();
  if (q > 0) { const g = 1 + 0.25 * (1 - Math.exp(-q * 16)) + 0.03 * Math.sin(q * 15); zack(x, mx, my, 560 * g, 800 * g, 15, 0.1 + q * 0.12, '#1b1019'); zack(x, mx, my, 535 * g, 765 * g, 15, 0.1 + q * 0.12, '#e2483a'); zack(x, mx, my, 480 * g, 665 * g, 15, 0.3 - q * 0.1, '#ffc53a'); zack(x, mx, my, 430 * g, 560 * g, 15, 0.1, '#fff3cf'); }
  else { x.globalAlpha = p; x.strokeStyle = '#fff6e0'; x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const w = i * 2.4, r0 = 330 + 260 * ((i * 7) % 5) / 5, r1 = r0 + 340 * p; x.lineWidth = 5 + (i % 3) * 4; x.beginPath(); x.moveTo(mx + Math.cos(w) * r0, my + Math.sin(w) * r0 * 1.3); x.lineTo(mx + Math.cos(w) * r1, my + Math.sin(w) * r1 * 1.3); x.stroke(); } x.globalAlpha = 1; }
  faust(x, mx, my, s * zu, -0.16 * (1 - mitt) + 0.05 * ruck * Math.sin(q * 60) - 0.05);
  // Spruenge in der "Kameralinse"
  if (q > 0) { x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineJoin = 'miter'; for (let i = 0; i < 13; i++) { const w = i * 0.4833 + 0.2, v = klemm(q / 0.05 + 0.4); x.beginPath(); for (let j = 0; j <= 4; j++) { const R = 470 + j * (130 + 25 * (i % 4)) * v, ww = w + 0.07 * Math.sin(i * 3.1 + j * 2.3); x[j ? 'lineTo' : 'moveTo'](540 + Math.cos(ww) * R, 1120 + Math.sin(ww) * R * 1.15); } x.lineWidth = 3 + (i % 3) * 1.6; x.stroke(); } if (q < 0.04) { x.fillStyle = 'rgba(255,250,235,.5)'; x.fillRect(0, 0, 1080, 1920); } }
  x.restore();
}
