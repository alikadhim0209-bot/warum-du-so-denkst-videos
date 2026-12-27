// Geteiltes Bild: derselbe Mensch in 2 oder 3 Fassungen nebeneinander, ueber jeder ein Balken, der steigt oder faellt ("Wer gewinnt?").
// Beispiel zum Rendern: src/dreifach_probe.js. Anleitung: strichwelt/ANLEITUNG.md, Abschnitt "Drei Fassungen".
import { klemm, weich, spur } from './folge.js';
// dreifach({ id, ab, rein, fassungen: [bauA, bauB, bauC], balken }) -> Szene fuer folge(). bau(R, plan, S) wie immer;
// jede Fassung rechnet das ganze Bild, gezeigt wird die Mitte: Figur und Handlung also mittig vor die Kamera stellen (sichtbar ist ein Drittel der Breite).
export function dreifach({ id, ab, rein, fassungen, balken: B, linie = 0.004 }) {
  const n = fassungen.length, quer = (globalThis.BILDFORMAT ?? 9 / 16) > 1; // quer: Spalten, hochkant: Reihen
  const feld = (i) => (quer ? [i / n, 0, 1 / n, 1] : [0, i / n, 1, 1 / n]);
  return { id, ab, rein, felder: fassungen.map((bau, i) => ({ bau, feld: feld(i) })), ueber(x, t, W, H) {
    x.fillStyle = '#141018'; const d = Math.round(linie * Math.max(W, H));
    for (let i = 1; i < n; i++) quer ? x.fillRect(W * i / n - d / 2, 0, d, H) : x.fillRect(0, H * i / n - d / 2, W, d);
    B?.(x, t, W, H);
  } };
}
// balken({ namen, farben, stand: [[t, [a, b, c]], ...], was, marke }) -> Zeichner; Werte 0..100. marke: [[t, 'ALTER 12'], ...] oben in der Mitte.
export function balken({ namen, farben = ['#e8413a', '#f2b91d', '#27b06a'], stand, was = '', marke = [], oben = 0.03 }) {
  const wert = (t, i) => spur(stand.map(([z, w]) => [z, w[i]]), t);
  return (x, t, W, H) => {
    const n = namen.length, quer = W > H, w = namen.map((_, i) => wert(t, i)), best = Math.max(...w), e = quer ? H / 1080 : W / 1080;
    const text = (s, X, Y, g, f = '#fff', a = 'center') => { x.font = `900 ${g * e}px "Libre Franklin"`; x.textAlign = a; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = g * e * 0.2; x.strokeStyle = '#141018'; x.strokeText(s, X, Y); x.fillStyle = f; x.fillText(s, X, Y); };
    const kasten = (X, Y, b, h, f) => { x.beginPath(); x.roundRect(X, Y, Math.max(b, 0), h, Math.min(h / 2, Math.max(b, 0) / 2)); x.fillStyle = f; x.fill(); };
    for (let i = 0; i < n; i++) {
      const X = quer ? W * (i + 0.5) / n : W / 2, Y0 = (quer ? H * oben + (marke.length ? 74 * e : 0) : H * (i / n) + (marke.length ? 78 : 26) * e), b = (quer ? W / n * 0.74 : W * 0.62), h = 34 * e, r = 6 * e;
      text(namen[i], X, Y0 + 22 * e, 42); const Y = Y0 + 54 * e;
      kasten(X - b / 2 - r, Y - r, b + 2 * r, h + 2 * r, '#141018'); kasten(X - b / 2, Y, b, h, '#fff');
      const dw = wert(t, i) - wert(t - 0.25, i), puls = klemm(Math.abs(dw) / 6); // bewegt er sich, leuchtet er
      x.save(); x.beginPath(); x.roundRect(X - b / 2, Y, b, h, h / 2); x.clip(); x.fillStyle = farben[i]; x.fillRect(X - b / 2, Y, b * klemm(w[i] / 100), h); x.fillStyle = `rgba(255,255,255,${0.28 + 0.4 * puls})`; x.fillRect(X - b / 2, Y + h * 0.14, b * klemm(w[i] / 100), h * 0.2); x.restore();
      text(String(Math.round(w[i])), X + b / 2 - 34 * e, Y + h / 2 + 1, 30);
      if (puls > 0.05) text(dw > 0 ? '+' : '–', X - b / 2 - 30 * e, Y + h / 2, 54 + 14 * puls, dw > 0 ? '#5ee08f' : '#ff6a5e');
      if (w[i] === best && w.filter((v) => v === best).length === 1) { const k = 15 * e, cx = X + (quer ? 0 : 0), cy = Y0 - 14 * e; if (quer && marke.length === 0) continue; x.beginPath(); x.moveTo(cx - 2 * k, cy + k * 0.7); x.lineTo(cx - 2 * k, cy - k); x.lineTo(cx - k, cy); x.lineTo(cx, cy - 1.4 * k); x.lineTo(cx + k, cy); x.lineTo(cx + 2 * k, cy - k); x.lineTo(cx + 2 * k, cy + k * 0.7); x.closePath(); x.lineWidth = 7 * e; x.strokeStyle = '#141018'; x.stroke(); x.fillStyle = '#ffd23c'; x.fill(); }
    }
    const m = marke.filter(([z]) => t >= z).pop(); if (m) { const g = 46 + 16 * (1 - weich(m[0], m[0] + 0.3, t)); text(was ? `${m[1]}  ·  ${was}` : m[1], W / 2, quer ? H * oben + 14 * e : 36 * e, quer ? g : 40); }
  };
}
