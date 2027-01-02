// Regel 31 (Kamera nie still, nur 12 Bewegungen): Schicht ueber allen Kamerafahrten eines Films.
// Tabelle aus KURZ.kamera.json (macht werkzeug/kamera31.py): [[ab, bis, art, staerke, { f: fester Winkel, z0: Ziel am Anfang }], ...]
// Gibt es keine Tabelle, bleibt alles wie frueher (alte, fertige Filme).
export const an31 = () => !!globalThis.KAMERA31;
const glatt = (u) => 0.6 * u + 0.4 * u * u * (3 - 2 * u); // weich an, weich aus, steht aber nie
export function kamera31(p, z, fov, t) {
  const L = globalThis.KAMERA31; let e = null; for (const q of L) { if (q[0] > t + 1e-6) break; e = q; } if (!e) return fov;
  const [a, b, arten, staerke, o = {}] = e, s = glatt(Math.min(1, Math.max(0, (t - a) / (b - a || 1)))), A = [arten].flat(), S = [staerke].flat();
  if (o.f) { const k = Math.tan(fov * Math.PI / 360) / Math.tan(o.f * Math.PI / 360); for (let i = 0; i < 3; i++) p[i] = z[i] + (p[i] - z[i]) * k; fov = o.f; } // Zoom wird zur echten Fahrt
  if (o.D) { const x = Math.min(1, Math.max(0, (t - a) / (b - a || 1))) * (o.D.length - 1), i = Math.min(o.D.length - 2, Math.floor(x)), k = o.D[i] + (o.D[i + 1] - o.D[i]) * (x - i); for (let q = 0; q < 3; q++) p[q] = z[q] + (p[q] - z[q]) * k; } // alte Fahrt nach vorn herausnehmen
  A.forEach((art, j) => {
    const k = S[j] ?? 0, d = [p[0] - z[0], p[1] - z[1], p[2] - z[2]], D = Math.hypot(...d), w = Math.hypot(d[0], d[2]) || 1e-6, m = (s - 0.5) * k;
    const dreh = (x) => { const c = Math.cos(x), n = Math.sin(x); p[0] = z[0] + d[0] * c + d[2] * n; p[2] = z[2] - d[0] * n + d[2] * c; };
    const nah = (v) => { for (let i = 0; i < 3; i++) p[i] = z[i] + (p[i] - z[i]) * v; };
    const hoch = (x) => { const el = Math.atan2(d[1], w) + x; p[1] = z[1] + Math.sin(el) * D; const q = Math.cos(el) * D / w; p[0] = z[0] + d[0] * q; p[2] = z[2] + d[2] * q; };
    if (art === 'dolly') nah(1 + k * (o.ab ?? 0.35) - k * s); // heran (Dolly In)
    else if (art === 'zurueck') nah(1 - k * 0.5 + k * s); // rueckwaerts
    else if (art === 'seite') { const r = [d[2] / w, -d[0] / w]; for (const [q, v] of [[p, 1], [z, 0.3]]) { q[0] += r[0] * D * m * v; q[2] += r[1] * D * m * v; } } // Side Tracking
    else if (art === 'neige') { const q = D * k * Math.sin((t - a) * 0.9); p[0] += d[2] / w * q; p[2] -= d[0] / w * q; } // POV: Kopf lehnt sich ganz langsam zur Seite (7 s hin und her)
    else if (art === 'bogen') dreh(m); // Kreis um die Figur (Teil von Backward Orbit und 360 Arc)
    else if (art === 'hoch') hoch(k * (s - 0.3)); // Vertical Arc (k > 0: nach oben)
    else if (art === 'kran') { const q = k * D * (1 - s); p[1] += q; z[1] += q * 0.25; } // Crane Down
    else if (art === 'kipp') z[1] -= D * k * (1 - s); // Tilt: von unten hoch
    else if (art === 'mit' && o.z0) { const q = [z[0] - o.z0[0], z[2] - o.z0[2]]; p[0] += q[0] * k; p[2] += q[1] * k; } // Schwenk wird zur Seitenfahrt
  });
  if (p[1] < 0.06) p[1] = 0.06;
  return fov;
}
