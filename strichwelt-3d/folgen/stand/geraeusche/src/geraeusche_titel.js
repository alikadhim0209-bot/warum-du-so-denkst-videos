// Titel und eigener Abspielbalken: ein Papierstreifen mit Tonwelle, der Kopf des Helden laeuft als Schieber mit. Kein Nachbau einer echten App.
import { rng } from './engine.js';
const F = '"Libre Franklin"', WELLEN = {
  hauch: (u, z) => Math.sin(Math.PI * u) ** 0.7 * (0.25 + 0.3 * z), knack: (u, z) => (Math.abs(u - 0.42) < 0.05 || Math.abs(u - 0.52) < 0.035 || Math.abs(u - 0.6) < 0.03 ? 1 : 0.1 + 0.08 * z), wumms: (u, z) => (u < 0.12 ? 0.1 : Math.exp(-3 * (u - 0.12)) * (0.7 + 0.3 * z)), unheimlich: (u, z) => (0.25 + 0.55 * u) * (0.6 + 0.4 * Math.sin(u * 23) ** 2),
  geld: (u, z) => (u < 0.14 ? 0.08 : u < 0.3 ? 0.95 - 3 * (u - 0.14) : Math.exp(-4 * (u - 0.3)) * (0.9 + 0.1 * z)), fehler: (u, z) => ((u > 0.16 && u < 0.34) || (u > 0.44 && u < 0.62) ? 0.75 : 0.08), schlag: (u, z) => (u < 0.35 ? 0.08 + u * u * 3 : Math.exp(-5 * (u - 0.35)) * (0.8 + 0.2 * z)), richtig: (u, z) => (u < 0.17 ? 0.08 : Math.exp(-3.2 * (u - 0.17)) * (0.85 + 0.15 * z)),
};
export const ARTEN = ['hauch', 'knack', 'wumms', 'unheimlich', 'geld', 'fehler', 'schlag', 'richtig'];
const schrift = (x, s, X, y, g, f, rand = 14) => { x.font = `900 ${g}px ${F}`; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.strokeStyle = '#17101a'; x.lineWidth = rand; x.strokeText(s, X, y); x.fillStyle = f; x.fillText(s, X, y); return x.measureText(s).width; };
// u 0..1 im laufenden Bild, datei = Name, nr 0..7, ruck = Ausschlag genau auf dem Geraeusch (0..1)
export function titel(x, t, { u, datei, nr, ruck = 0, seit = 9 }) {
  x.save(); x.textAlign = 'left'; const A = 'Geräusche, die', B = 'JEDER', C = ' kennt', g1 = 84, g2 = 104;
  x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 16; x.shadowOffsetY = 6; x.font = `900 ${g1}px ${F}`; const wa = x.measureText(A).width; schrift(x, A, 540 - wa / 2, 312, g1, '#fff8ea', 16);
  x.font = `900 ${g2}px ${F}`; const wb = x.measureText(B).width, wc = x.measureText(C).width, X0 = 540 - (wb + wc) / 2; schrift(x, B, X0, 412, g2, '#ffc53a', 18); schrift(x, C, X0 + wb, 412, g2, '#fff8ea', 18); x.restore();
  // Balken
  const X = 170, Y = 452, W = 740, H = 112, ein = Math.min(1, seit / 0.12), k = 1 + 0.035 * ruck; x.save(); x.translate(540, Y + H / 2); x.scale(k, k * (0.9 + 0.1 * ein)); x.rotate(-0.008); x.translate(-540, -Y - H / 2);
  x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 14; x.shadowOffsetY = 7; x.fillStyle = '#17101a'; x.beginPath(); x.roundRect(X - 7, Y - 7, W + 14, H + 14, 26); x.fill(); x.shadowColor = 'transparent';
  x.beginPath(); x.roundRect(X, Y, W, H, 20); x.fillStyle = '#fbf1dc'; x.fill(); x.save(); x.clip();
  x.fillStyle = 'rgba(190,140,70,.10)'; for (let i = 0; i < 9; i++) x.fillRect(X, Y + 8 + i * 13, W, 2); x.restore();
  x.font = `900 38px ${F}`; x.fillStyle = '#17101a'; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillText(datei, X + 26, Y + 42); x.textAlign = 'right'; x.font = `900 30px ${F}`; x.fillStyle = '#9a7c52'; x.fillText(`${nr + 1} von 8`, X + W - 26, Y + 41);
  const wx = X + 30, ww = W - 60, wy = Y + 77, n = 62, Z = rng(5 + nr * 7), f = WELLEN[ARTEN[nr]], px = wx + ww * u; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, h = Math.max(5, 46 * Math.min(1, f(q, Z()))), xx = wx + q * ww; x.fillStyle = xx < px ? '#e2483a' : '#d3bd96'; x.beginPath(); x.roundRect(xx - 3.6, wy - h / 2, 7.2, h, 3.6); x.fill(); }
  // Schieber: kleiner Kopf des Helden
  const r = 23 + 5 * ruck; x.save(); x.translate(px, wy - 1); x.rotate(0.12 * Math.sin(t * 12) + 0.25 * ruck); x.fillStyle = '#17101a'; x.beginPath(); x.arc(0, 0, r + 4, 0, 7); x.fill(); x.fillStyle = '#fff9f4'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.save(); x.clip(); x.fillStyle = '#3b2a20'; x.beginPath(); x.ellipse(0, -r * 0.98, r * 1.1, r * 0.55, 0, 0, 7); x.fill(); x.restore(); x.fillStyle = '#17101a'; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * r * 0.33, r * 0.05, 3.3 + 1.5 * ruck, 0, 7); x.fill(); } x.beginPath(); x.ellipse(0, r * 0.5, 4 + 2 * ruck, 1.8 + 5 * ruck, 0, 0, 7); x.fill(); x.restore(); x.restore();
}
