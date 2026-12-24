// Zeichenwerkzeuge der Strichfiguren: Farbausgleich, weiche Kurven, Pinselstriche mit Druck, Schlauchglieder.
export const TUSCHE = '#231621';
export const HELL = 1.7; // Materialhelligkeit; Canvas-Farben liegen dadurch unter 1
export const TAU = Math.PI * 2,
  GR = Math.PI / 180;
export const kl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mi = (a, b, u) => a + (b - a) * u,
  we = (a, b, x) => {
    const t = kl((x - a) / (b - a || 1e-6));
    return t * t * (3 - 2 * t);
  };
// ruhiger Pseudozufall aus Zahlen
export const zuf = (a, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7 + 11.3) * 43758.5453;
  return s - Math.floor(s);
};

// ---------- Farben ----------
// Endfarben werden direkt eingetragen: hier wird die Bildendstufe der Engine (Saettigung, Kontrast, Anhebung) zurueckgerechnet.
const zuLin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  zuS = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055),
  grau = (a) => 0.3 * a[0] + 0.59 * a[1] + 0.11 * a[2];
let Z = null;
const lager = new Map();
export function setzeLicht(L) {
  const k = JSON.stringify([L.stufe, L.ton]);
  if (!lager.has(k)) lager.set(k, { stufe: L.stufe, ton: hexZahl(L.ton || '#ffffff'), merk: new Map() });
  Z = lager.get(k);
}
export const hexZahl = (h) => {
  if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const zuHex = (a) =>
  '#' +
  a
    .map((v) =>
      Math.round(kl(v) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
export const mhex = (a, b, u) => {
  const x = hexZahl(a),
    y = hexZahl(b);
  return zuHex(x.map((v, i) => v + (y[i] - v) * u));
};
export const dunkler = (h, u) => mhex(h, '#1c0d1a', u),
  heller = (h, u) => mhex(h, '#fff6ea', u);
export function farbe(hex, alpha = 1) {
  const key = hex + alpha;
  const alt = Z.merk.get(key);
  if (alt) return alt;
  const ziel = hexZahl(hex).map((v, i) => v * Z.ton[i]),
    st = Z.stufe;
  let a = ziel;
  for (let i = 0; i < 12; i++) {
    const l = grau(a),
      x = ziel.map((v, j) => (v - st.lift[j] * (1 - l) - 0.5) / st.con + 0.5),
      lx = grau(x);
    a = x.map((v) => kl(lx + (v - lx) / st.sat));
  }
  const c = a.map((v) => {
    let y = zuLin(v);
    if (y > 0.75) y = 0.75 - Math.log(1 - kl((y - 0.75) / 0.25, 0, 0.8)) / 1.6;
    return Math.round(kl(zuS(y / HELL)) * 2550) / 10;
  });
  const s = `rgba(${c.join(',')},${alpha})`;
  Z.merk.set(key, s);
  return s;
}
export function verlauf(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [u, h, a] of stops) g.addColorStop(u, farbe(h, a));
  return g;
}
export function kreisverlauf(c, x, y, r0, r1, stops) {
  const g = c.createRadialGradient(x, y, r0, x, y, r1);
  for (const [u, h, a] of stops) g.addColorStop(u, farbe(h, a));
  return g;
}

// ---------- Formen ----------
// weiche Kurve durch Punkte; Knicke ueber 'ecke' (Bogenmass) bleiben spitz
export function kurve(c, P, ecke = 0.85, zu = true) {
  const n = P.length;
  if (n < 2) return;
  const L = zu ? n : n - 1,
    E = [];
  for (let i = 0; i < L; i++) {
    const a = P[i],
      b = P[(i + 1) % n],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1e-6;
    E.push([dx / l, dy / l, l]);
  }
  const Tn = P.map((_, i) => {
    if (!zu && (i === 0 || i === n - 1)) return null;
    const e = E[(i - 1 + L) % L],
      f = E[i % L],
      w = Math.acos(kl(e[0] * f[0] + e[1] * f[1], -1, 1));
    if (w > ecke) return null;
    const u = f[2] / (e[2] + f[2]),
      x = e[0] * u + f[0] * (1 - u),
      y = e[1] * u + f[1] * (1 - u),
      l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  });
  c.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < L; i++) {
    const a = P[i],
      b = P[(i + 1) % n],
      e = E[i],
      ta = Tn[i] || e,
      tb = Tn[(i + 1) % n] || e,
      k = e[2] / 3;
    c.bezierCurveTo(a[0] + ta[0] * k, a[1] + ta[1] * k, b[0] - tb[0] * k, b[1] - tb[1] * k, b[0], b[1]);
  }
  if (zu) c.closePath();
}
export function form(c, P, f, ecke) {
  c.beginPath();
  kurve(c, P, ecke);
  c.fillStyle = f;
  c.fill();
}
export function vieleck(c, P) {
  c.beginPath();
  P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.closePath();
}
// Flaeche mit Tuschekontur: erst Strich, dann Fuellung
export function flaeche(c, P, f, w = 0, { ecke = 0.85, tusche = TUSCHE } = {}) {
  c.beginPath();
  kurve(c, P, ecke);
  if (w) {
    c.lineWidth = w * 2;
    c.lineJoin = 'round';
    c.strokeStyle = farbe(tusche);
    c.stroke();
  }
  c.fillStyle = f[0] === '#' ? farbe(f) : f;
  c.fill();
}
export function linie(c, P, w, f = TUSCHE, a = 1, ecke = 0.85) {
  c.beginPath();
  kurve(c, P, ecke, false);
  c.lineWidth = w;
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = farbe(f, a);
  c.stroke();
}
export function kreis(c, x, y, rx, f, ry = rx, w = 0, tusche = TUSCHE, dreh = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, dreh, 0, TAU);
  if (w) {
    c.lineWidth = w * 2;
    c.strokeStyle = farbe(tusche);
    c.stroke();
  }
  if (f) {
    c.fillStyle = f[0] === '#' ? farbe(f) : f;
    c.fill();
  }
}
// Punkte entlang einer weichen Kurve
export function abtasten(P, n = 14) {
  const A = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)],
      p1 = P[i],
      p2 = P[i + 1],
      p3 = P[Math.min(P.length - 1, i + 2)],
      k = Math.max(2, Math.ceil(n / (P.length - 1)));
    for (let j = 0; j < k + (i === P.length - 2 ? 1 : 0); j++) {
      const u = j / k,
        u2 = u * u,
        u3 = u2 * u;
      A.push(
        [0, 1].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * u3)),
      );
    }
  }
  return A;
}
// Pinselstrich mit Druckverlauf: spitz = [Anfang, Ende] als Anteil der vollen Breite
export function pinsel(c, P, w, f = TUSCHE, { a = 1, spitz = [0.15, 0.15], n = 14, bauch = 0.6 } = {}) {
  if (P.length < 2) return;
  const Q = P.length > 8 ? P : abtasten(P, n),
    L = [],
    R = [],
    m = Q.length - 1;
  for (let i = 0; i <= m; i++) {
    const p = Q[Math.max(0, i - 1)],
      q = Q[Math.min(m, i + 1)],
      dx = q[0] - p[0],
      dy = q[1] - p[1],
      l = Math.hypot(dx, dy) || 1e-6,
      u = i / m,
      s = u < 0.5 ? spitz[0] : spitz[1],
      h = (w / 2) * (s + (1 - s) * Math.pow(Math.sin(Math.PI * kl(u, 0.0, 1)), bauch));
    L.push([Q[i][0] - (dy / l) * h, Q[i][1] + (dx / l) * h]);
    R.push([Q[i][0] + (dy / l) * h, Q[i][1] - (dx / l) * h]);
  }
  vieleck(c, [...L, ...R.reverse()]);
  c.fillStyle = f[0] === '#' ? farbe(f, a) : f;
  c.fill();
  if (Math.max(...spitz) > 0.5) {
    for (const [i, s] of [
      [0, spitz[0]],
      [m, spitz[1]],
    ])
      if (s > 0.5) {
        c.beginPath();
        c.arc(Q[i][0], Q[i][1], (w / 2) * s, 0, TAU);
        c.fill();
      }
  }
}

// ---------- Schlauchglied ----------
// a -> Gelenk -> b mit gerundetem Knick. seite: -1..1 (Beugerichtung und -staerke), lang = Gliedlaenge
export function gelenk(a, b, lang, seite) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    d = Math.hypot(dx, dy) || 1e-6,
    h = Math.sqrt(Math.max(0, (lang / 2) ** 2 - (d / 2) ** 2)) * seite;
  return [(a[0] + b[0]) / 2 + (-dy / d) * h, (a[1] + b[1]) / 2 + (dx / d) * h];
}
export function gliedweg(a, k, b, rund = 0.42) {
  // Punktliste: gerade - Bogen - gerade
  const kurz = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u],
    s = kurz(k, a, rund),
    e = kurz(k, b, rund),
    Q = [];
  for (let i = 0; i <= 3; i++) Q.push(kurz(a, s, i / 4));
  for (let i = 0; i <= 12; i++) {
    const u = i / 12,
      v = 1 - u;
    Q.push([v * v * s[0] + 2 * u * v * k[0] + u * u * e[0], v * v * s[1] + 2 * u * v * k[1] + u * u * e[1]]);
  }
  for (let i = 1; i <= 4; i++) Q.push(kurz(e, b, i / 4));
  return Q;
}
export function schlauch(c, Q, w, o = {}) {
  const zug = (dx, dy, b, f, a = 1) => {
    c.beginPath();
    Q.forEach((p, i) => (i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy)));
    c.lineCap = c.lineJoin = 'round';
    c.lineWidth = b;
    c.strokeStyle = farbe(f, a);
    c.stroke();
  };
  if (o.saum) zug(0, 0, w + o.saum[0], o.saum[1], o.saum[2] ?? 1);
  zug(0, 0, w, o.farbe || TUSCHE);
  // zarte helle Kante auf der Lichtseite, damit der Schlauch rund wirkt
  zug(-w * 0.2 * (o.seite ?? 1), -w * 0.17, w * 0.2, o.glanz || '#54404c', o.glanzstaerke ?? 0.5);
  if (o.rand) zug(w * 0.36, -w * 0.02, w * 0.12, o.rand, 0.42);
}
export function text(c, s, x, y, h, f = TUSCHE, { fett = 900, breit, ausrichtung = 'center' } = {}) {
  c.save();
  c.font = `${fett} 100px "Libre Franklin", sans-serif`;
  c.textAlign = ausrichtung;
  c.textBaseline = 'middle';
  let k = h / 72;
  if (breit) k = Math.min(k, breit / c.measureText(s).width);
  c.translate(x, y);
  c.scale(k, k);
  c.fillStyle = farbe(f);
  c.fillText(s, 0, 6);
  c.restore();
}
