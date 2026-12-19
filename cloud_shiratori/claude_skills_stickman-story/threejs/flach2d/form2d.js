// form2d.js – 2D-Formen als Punktlisten (Welt-Pixel, y nach oben) für flache Figuren in Three.js.
// Kapsel, Ellipse, Strich (Linie mit runden Enden), Glätten (Chaikin), Kontur-Versatz, Zittern (Kreide-Look).
// Reines Rechnen, kein THREE nötig. Alle Polygone geschlossen, Punkte als [x, y].

export function chaikin(p, it = 2) {
  let q = p;
  for (let k = 0; k < it; k++) {
    const r = [];
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length];
      r.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
    }
    q = r;
  }
  return q;
}

export function flaeche(p) {
  let s = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }
  return s / 2;
}

export const gegenUhr = (p) => (flaeche(p) < 0 ? p.slice().reverse() : p);

/** Polygon um w nach außen versetzen (Gehrung begrenzt). zitter(i, n) optional: zusätzlicher Versatz je Punkt. */
export function versatz(p0, w, zitter = null) {
  // doppelte Punkte (Ecken-Trick für Chaikin) entfernen: Kanten der Länge 0 erzeugen sonst Konturspitzen
  const p = gegenUhr(p0).filter((q, i, a) => { const v = a[(i + 1) % a.length]; return Math.hypot(q[0] - v[0], q[1] - v[1]) > 0.05; });
  const n = p.length, r = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n];
    let e1 = [b[0] - a[0], b[1] - a[1]], e2 = [c[0] - b[0], c[1] - b[1]];
    const l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1;
    const n1 = [e1[1] / l1, -e1[0] / l1], n2 = [e2[1] / l2, -e2[0] / l2];
    let m = [n1[0] + n2[0], n1[1] + n2[1]];
    const lm = Math.hypot(...m) || 1; m = [m[0] / lm, m[1] / lm];
    const cos = Math.max(0.4, m[0] * n1[0] + m[1] * n1[1]);
    const ww = (w + (zitter ? zitter(i, n) : 0)) / cos;
    r.push([b[0] + m[0] * ww, b[1] + m[1] * ww]);
  }
  return r;
}

/** Kapsel von a nach b mit Radien r1 (bei a) und r2 (bei b). */
export function kapsel(a, b, r1, r2 = r1, n = 14) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-6;
  const u = [dx / L, dy / L], nn = [-u[1], u[0]];
  const phi = Math.asin(Math.max(-0.9, Math.min(0.9, (r1 - r2) / L)));
  const g = Math.PI / 2 + phi, pts = [];
  const pt = (c, r, al) => [c[0] + r * (Math.cos(al) * u[0] + Math.sin(al) * nn[0]), c[1] + r * (Math.cos(al) * u[1] + Math.sin(al) * nn[1])];
  for (let i = 0; i <= n; i++) pts.push(pt(b, r2, -g + (2 * g * i) / n));
  for (let i = 0; i <= n; i++) pts.push(pt(a, r1, g + ((2 * Math.PI - 2 * g) * i) / n));
  return pts;
}

export function ellipse(cx, cy, rx, ry = rx, rot = 0, n = 40) {
  const c = Math.cos(rot), s = Math.sin(rot), p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, x = rx * Math.cos(a), y = ry * Math.sin(a);
    p.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return p;
}

/** Offene Linie (Polyline) mit Breite w als Polygon, runde Enden. */
export function strich(pl, w, kappe = 6) {
  const h = w / 2, n = pl.length, L = [], R = [];
  const nor = (i) => {
    const a = pl[Math.max(0, i - 1)], b = pl[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  for (let i = 0; i < n; i++) { const m = nor(i); L.push([pl[i][0] + m[0] * h, pl[i][1] + m[1] * h]); R.push([pl[i][0] - m[0] * h, pl[i][1] - m[1] * h]); }
  const kap = (c, m, rueck) => {
    const r = [], a0 = Math.atan2(m[1], m[0]);
    for (let k = 1; k < kappe; k++) { const a = a0 + (rueck ? 1 : -1) * Math.PI * (k / kappe); r.push([c[0] + Math.cos(a) * h, c[1] + Math.sin(a) * h]); }
    return r;
  };
  const mE = nor(n - 1), mA = nor(0);
  return [...L, ...kap(pl[n - 1], mE, false), ...R.reverse(), ...kap(pl[0], [-mA[0], -mA[1]], false)];
}

export const verschiebe = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);
export const spiegel = (p) => p.map(([x, y]) => [-x, y]).reverse();

/** Deterministisches Rauschen 1D (für Kreide-Zittern). */
export function rausch(i, seed = 1) {
  const f = (k) => { const s = Math.sin(k * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); };
  const a = Math.floor(i), t = i - a, w = t * t * (3 - 2 * t);
  return f(a) * (1 - w) + f(a + 1) * w;
}

/** Glied (Arm/Bein) von a nach b mit Breitenprofil ws = [[t, rLinks, rRechts], …] (t 0..1), runde Enden. */
export function glied(a, b, ws, kappe = 8, tiefe = [1, 1]) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-6, u = [dx / L, dy / L], nn = [-u[1], u[0]];
  const P = (t, q, f = 0) => [a[0] + u[0] * (L * t + f) + nn[0] * q, a[1] + u[1] * (L * t + f) + nn[1] * q];
  const pts = ws.map(([t, rl]) => P(t, rl));
  const e = ws[ws.length - 1], s = ws[0];
  for (let k = 1; k < kappe; k++) { const al = (Math.PI * k) / kappe, r = (e[1] + e[2]) / 2; pts.push(P(e[0], Math.cos(al) * (al < Math.PI / 2 ? e[1] : e[2]), Math.sin(al) * r * tiefe[1])); }
  for (let i = ws.length - 1; i >= 0; i--) pts.push(P(ws[i][0], -ws[i][2]));
  for (let k = 1; k < kappe; k++) { const al = (Math.PI * k) / kappe, r = (s[1] + s[2]) / 2; pts.push(P(s[0], -Math.cos(al) * (al < Math.PI / 2 ? s[2] : s[1]), -Math.sin(al) * r * tiefe[0])); }
  return pts;
}

/** Tropfen: Spitze oben bei (x, y), Kugel unten (Gesamtlänge len, Radius r). */
export function tropfen(x, y, len, r, n = 18) {
  const cy = y - len + r, p = [[x, y]];
  const a0 = Math.acos(Math.min(0.98, r / (len - r)));            // Berührpunkt der Tangente (Winkel von oben)
  for (let i = 0; i <= n; i++) { const a = a0 + ((2 * Math.PI - 2 * a0) * i) / n; p.push([x + r * Math.sin(a), cy + r * Math.cos(a)]); }
  return p;
}
