// Gemalte Landschaft: Baumgruppen aus abgemessenen Umrissen mit Blattstrichen, Haeuser, Wiesenstreifen, Masten
import * as THREE from 'three';
import { rng } from './engine.js';
import { UMRISSE } from './umrisse.js';

const lesen = new Map();
function gruppe(name) {
  if (!lesen.has(name))
    lesen.set(
      name,
      UMRISSE[name].split('\n').map((z) => {
        const [f, ...q] = z.split(' '),
          p = [];
        let x = 0,
          y = 0;
        for (let i = 0; i < q.length; i += 2) {
          x += +q[i];
          y += +q[i + 1];
          p.push([x / 2, y / 2]);
        }
        const n = parseInt(f, 16);
        return { rgb: [(n >> 16) & 255, (n >> 8) & 255, n & 255], p };
      }),
    );
  return lesen.get(name);
}
const css = ([r, g, b], a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;

// Eine Baumgruppe malen. dx/dy/s verschieben und skalieren sie, blatt = Laenge der Blattstriche,
// nur(x,y,rgb) kann Flaechen weglassen (z.B. Haeuser).
export function baeume(c, name, { dx = 0, dy = 0, s = 1, blatt = 4.2, dichte = 1, seed = 3, nur = null } = {}) {
  const R = rng(seed);
  c.save();
  c.translate(dx, dy);
  c.scale(s, s);
  c.lineJoin = c.lineCap = 'round';
  const flaechen = gruppe(name).filter((f) => !nur || nur(f.p[0][0], f.p[0][1], f.rgb, f.p));
  for (const { rgb, p } of flaechen) {
    c.fillStyle = c.strokeStyle = css(rgb);
    c.beginPath();
    c.moveTo((p[p.length - 1][0] + p[0][0]) / 2, (p[p.length - 1][1] + p[0][1]) / 2);
    for (let i = 0; i < p.length; i++) {
      const n = p[(i + 1) % p.length];
      c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + n[0]) / 2, (p[i][1] + n[1]) / 2);
    }
    c.closePath();
    c.fill();
    c.lineWidth = 1.3;
    c.stroke();
  }
  // Laub: kurze Pinselstriche am Rand und im Inneren jeder gruenen Flaeche
  for (const { rgb, p } of flaechen) {
    const [r, g, b] = rgb;
    if (g < r + 14 || g < b + 6) continue;
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        n = p[(i + 1) % p.length],
        l = Math.hypot(n[0] - a[0], n[1] - a[1]);
      for (let t = R() * 5; t < l; t += (3.4 + 5 * R()) / dichte) {
        const x = a[0] + ((n[0] - a[0]) * t) / l + (R() - 0.5) * 3,
          y = a[1] + ((n[1] - a[1]) * t) / l + (R() - 0.5) * 3,
          w = -0.7 + 1.9 * R(),
          h = blatt * (0.5 + 0.8 * R()),
          k = 1 + (R() - 0.5) * 0.16;
        c.fillStyle = css([r * k, g * k, b * k], 0.85);
        c.beginPath();
        c.ellipse(x, y, h, h * (0.26 + 0.2 * R()), w, 0, 7);
        c.fill();
      }
    }
  }
  c.restore();
}

// Laubwerk: macht aus den glatten Farbflaechen einer fertig gemalten Baumtafel getupftes Laub. Erst zerfransen alle Kanten
// (Bildpunkte wandern um 'rand' Punkte), dann legen sich kleine Blatttupfen in den Farben ihrer Nachbarschaft darueber.
// korn = Blattgroesse, dichte = Tupfen je Blattflaeche, spiel = Helligkeitsstreuung, wo(x, y) kann Stellen aussparen (Tafelpunkte)
const weichbild = (c, r) => {
  const k = document.createElement('canvas');
  [k.width, k.height] = [c.canvas.width, c.canvas.height];
  const g = k.getContext('2d', { willReadFrequently: true });
  g.filter = `blur(${r}px)`;
  g.drawImage(c.canvas, 0, 0);
  return g.getImageData(0, 0, k.width, k.height).data;
};
export function laubwerk(
  c,
  { rand = 1.9, korn = 1.8, dichte = 0.7, spiel = 0.17, deckung = 0.58, weich = 1.8, zweige = 1, seed = 9, wo = null } = {},
) {
  const { width: B, height: H } = c.canvas,
    m = c.getTransform(),
    q = m.a,
    im = c.getImageData(0, 0, B, H),
    alt = im.data.slice(),
    d = im.data,
    glatt = weichbild(c, weich * q),
    R = rng(seed),
    n = 256,
    wurf = Float32Array.from({ length: n * n }, R),
    rausch = (x, y) => {
      const i = Math.floor(x),
        j = Math.floor(y),
        f = x - i,
        g = y - j,
        w = (a, b) => wurf[((j + b) & (n - 1)) * n + ((i + a) & (n - 1))];
      return (w(0, 0) * (1 - f) + w(1, 0) * f) * (1 - g) + (w(0, 1) * (1 - f) + w(1, 1) * f) * g;
    },
    fein = 1 / (korn * 1.25 * q),
    grob = 1 / (korn * 3.4 * q),
    gruen = (o) => alt[o + 3] > 150 && alt[o + 1] > alt[o] + 6 && alt[o + 1] > alt[o + 2] - 12;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < B; x++) {
      const z = (y * B + x) * 4;
      if (wo && !wo((x - m.e) / q, (y - m.f) / q)) continue;
      const u = x + ((rausch(x * fein, y * fein) - 0.5) * 1.5 + (rausch(x * grob + 40, y * grob) - 0.5)) * 2 * rand * q,
        v = y + ((rausch(x * fein + 90, y * fein + 70) - 0.5) * 1.5 + (rausch(x * grob, y * grob + 55) - 0.5)) * 2 * rand * q,
        i = Math.min(B - 1, Math.max(0, Math.round(u))),
        j = Math.min(H - 1, Math.max(0, Math.round(v))),
        o = (j * B + i) * 4;
      // Himmel und Haeuser behalten ihre Kanten, nur wo Laub beteiligt ist, wird gewandert
      if (!gruen(o) && !gruen(z)) continue;
      for (let e = 0; e < 4; e++) d[z + e] = alt[o + e];
      // im Inneren der Kronen verlaufen die Flaechen ineinander
      if (gruen(o) && glatt[o + 3] > 235) for (let e = 0; e < 3; e++) d[z + e] = alt[o + e] * 0.35 + glatt[o + e] * 0.65;
    }
  c.putImageData(im, 0, 0);
  c.save();
  c.resetTransform();
  // kurze gebogene Zweige und helle Blattraender
  for (let k = (zweige * B * H) / (q * q * 420); k > 0; k--) {
    const x = R() * B,
      y = R() * H,
      o = ((y | 0) * B + (x | 0)) * 4;
    if (!gruen(o) || (wo && !wo((x - m.e) / q, (y - m.f) / q))) continue;
    const h = R() < 0.55 ? 0.62 : 1.3,
      l = (3 + 5 * R()) * q,
      w = R() * 6.283,
      [e, f] = [Math.cos(w) * l, Math.sin(w) * l * 0.7],
      r = (R() - 0.5) * l;
    c.globalAlpha = 0.25 + 0.3 * R();
    c.strokeStyle = css([0, 1, 2].map((v) => Math.min(255, alt[o + v] * h)));
    c.lineWidth = (0.6 + 0.7 * R()) * q;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + e * 0.5 + r, y + f * 0.5 - Math.abs(r), x + e, y + f);
    c.stroke();
  }
  const zahl = ((B * H) / (korn * korn * q * q * 4)) * dichte;
  for (let k = 0; k < zahl; k++) {
    const x = R() * B,
      y = R() * H,
      o = ((y | 0) * B + (x | 0)) * 4;
    if (!gruen(o) || (wo && !wo((x - m.e) / q, (y - m.f) / q))) continue;
    // Farbe aus der Nachbarschaft holen
    const w = R() * 6.283,
      l = korn * q * (1 + 5 * R()),
      i = Math.min(B - 1, Math.max(0, (x + Math.cos(w) * l) | 0)),
      j = Math.min(H - 1, Math.max(0, (y + Math.sin(w) * l) | 0)),
      p = gruen((j * B + i) * 4) ? (j * B + i) * 4 : o,
      h = 1 + (R() - 0.5) * 2 * spiel;
    c.globalAlpha = deckung * (0.5 + 0.5 * R());
    c.fillStyle = css([alt[p] * h, Math.min(255, alt[p + 1] * h), alt[p + 2] * h]);
    c.beginPath();
    c.ellipse(x, y, korn * q * (0.5 + 0.7 * R()), korn * q * (0.18 + 0.24 * R()), -1.2 + 2.4 * R(), 0, 7);
    c.fill();
  }
  c.restore();
}

// Vieleck mit gerundeten Ecken
function rundweg(c, p) {
  c.beginPath();
  c.moveTo((p[p.length - 1][0] + p[0][0]) / 2, (p[p.length - 1][1] + p[0][1]) / 2);
  for (let i = 0; i < p.length; i++) {
    const n = p[(i + 1) % p.length];
    c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + n[0]) / 2, (p[i][1] + n[1]) / 2);
  }
  c.closePath();
}

// Laubflaeche aus einem Umriss: Grundton, dazu weiche Blattflecken heller und dunkler
export function krone(c, p, farbe, { hell, dunkel, seed = 1, korn = 2.2, dichte = 1 }) {
  const R = rng(seed),
    xs = p.map((q) => q[0]),
    ys = p.map((q) => q[1]),
    [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  c.save();
  const deckt = c.globalAlpha;
  c.fillStyle = farbe;
  rundweg(c, p);
  c.fill();
  // ausgefranster Rand
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let t = R() * korn; t < l; t += korn * (0.6 + R())) {
      c.beginPath();
      c.ellipse(a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l, korn * (0.5 + 0.8 * R()), korn * (0.3 + 0.4 * R()), R() * 3, 0, 7);
      c.fill();
    }
  });
  rundweg(c, p);
  c.clip();
  const n = (((x1 - x0) * (y1 - y0) * 0.3 * dichte) / (korn * korn)) | 0;
  for (let i = 0; i < n; i++) {
    const v = R(),
      y = y0 + v * (y1 - y0);
    c.fillStyle = R() > v * 0.8 + 0.1 ? hell : dunkel;
    c.globalAlpha = deckt * (0.25 + 0.4 * R());
    c.beginPath();
    c.ellipse(x0 + R() * (x1 - x0), y, korn * (0.5 + 1.1 * R()), korn * (0.25 + 0.4 * R()), -0.8 + 1.6 * R(), 0, 7);
    c.fill();
  }
  c.restore();
}

// Kraut am Strassenrand: Stiele mit Blaettchen, art = 'gras' | 'stiel' | 'busch' | 'niedrig'
export function kraut(c, x, y, h, b, art, { hell = '#d5ea9a', mittel = '#80a85c', dunkel = '#46663a', seed = 1 } = {}) {
  const R = rng(seed);
  c.save();
  c.lineCap = 'round';
  const halm = (x0, x1, h, w, f, bieg = 0) => {
    c.strokeStyle = f;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x0, y);
    c.quadraticCurveTo(x0 + bieg, y - h * 0.55, x1, y - h);
    c.stroke();
  };
  const blatt = (px, py, r, f, a) => {
    c.fillStyle = f;
    c.beginPath();
    c.ellipse(px, py, r, r * 0.36, a, 0, 7);
    c.fill();
  };
  const n = { gras: 12, stiel: 5, busch: 12, niedrig: 7 }[art];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n - 0.5 + (R() - 0.5) * 0.2,
      hh = h * (art === 'stiel' ? 0.75 + 0.25 * R() : 1 - Math.abs(u) * 1.1) * (0.8 + 0.2 * R()),
      f = [mittel, dunkel, hell, mittel][(R() * 4) | 0];
    c.globalAlpha = 0.65 + 0.3 * R();
    halm(x + u * b * 0.35, x + u * b * (art === 'stiel' ? 0.7 : 1.25), hh, 0.5 + 0.6 * R(), f, u * b * 0.2);
    if (art !== 'gras')
      for (let k = 0; k < (art === 'stiel' ? 7 : 4); k++)
        blatt(
          x + u * b * (0.4 + 0.7 * R()) + (R() - 0.5) * b * 0.4,
          y - hh * (0.05 + 0.95 * R()),
          0.7 + 1.3 * R(),
          [dunkel, mittel, mittel, hell][(R() * 4) | 0],
          Math.PI / 2 + (R() - 0.5) * 1.6,
        );
  }
  // dunkler Fuss
  c.globalAlpha = 0.8;
  for (let i = 0; i < 3; i++) blatt(x + (R() - 0.5) * b * 0.5, y - 0.4 - R() * 2, 0.7 + 0.9 * R(), dunkel, (R() - 0.5) * 2);
  c.restore();
}

// Einfache Krone als weiche Laubmasse, unten bis zum Boden gezogen (fuer ferne Baeume im Dunst)
export function laub(c, x, y, r, farbe, { seed = 1, boden = null } = {}) {
  const R = rng(seed);
  c.fillStyle = farbe;
  if (boden) c.fillRect(x - r * 0.75, y, r * 1.5, boden - y);
  for (let i = 0; i < 14; i++) {
    const a = R() * 6.3,
      d = r * (0.25 + 0.5 * R());
    c.beginPath();
    c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, r * (0.3 + 0.2 * R()), r * (0.24 + 0.16 * R()), R() * 3, 0, 7);
    c.fill();
  }
}

// Weisses Haus mit Fensterreihen, flachem dunklem Dach
export function haus(c, x0, y0, x1, y1, { fenster = [], dach = 0, wand = '#f3f5f3', glas = '#6f7d80' } = {}) {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, '#eef1f3');
  g.addColorStop(0.7, wand);
  g.addColorStop(1, '#e4e8ec');
  c.fillStyle = g;
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (dach) {
    c.fillStyle = '#7e8698';
    c.fillRect(x0 - 1, y0 - dach, x1 - x0 + 2, dach);
  }
  c.fillStyle = glas;
  for (const [x, y, b = 3.4, h = 6] of fenster) c.fillRect(x - b / 2, y - h / 2, b, h);
}

// Stamm mit Verjuengung und optionalen Gabelaesten
export function stamm(c, x, y0, y1, b, farbe, { neige = 0, aeste = [] } = {}) {
  c.fillStyle = c.strokeStyle = farbe;
  c.beginPath();
  c.moveTo(x + neige - b * 0.35, y0);
  c.lineTo(x + neige + b * 0.35, y0);
  c.lineTo(x + b * 0.6, y1);
  c.lineTo(x - b * 0.6, y1);
  c.fill();
  c.lineCap = 'round';
  for (const [t, ax, ay, w = b * 0.5] of aeste) {
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x + neige * (1 - t), y0 + (y1 - y0) * t);
    c.quadraticCurveTo(x + ax * 0.45, y0 + (y1 - y0) * t + ay * 0.35, x + ax, y0 + (y1 - y0) * t + ay);
    c.stroke();
  }
}

// Schlanke dunkle Fichte: helle Lichtseite links, gestufte dunkle Zweige rechts, dazwischen Luft
// luft: Aststufen schweben mit Luecken uebereinander, der Stamm ist kaum zu sehen
export function fichte(c, x, y0, y1, b, { licht = '#6f9f97', dunkel = '#2f5d58', seed = 1, stufe = 6, luft = false } = {}) {
  const R = rng(seed);
  c.globalAlpha = luft ? 0.35 : 1;
  c.fillStyle = dunkel;
  c.beginPath();
  c.moveTo(x - 0.6, y0 - 4);
  c.lineTo(x + 0.8, y0 - 4);
  c.lineTo(x + 1.6, y1);
  c.lineTo(x - 1.6, y1);
  c.fill();
  c.globalAlpha = 1;
  for (let y = y0; y < y1; y += stufe) {
    const t = (y - y0) / (y1 - y0),
      w = b * (0.14 + 0.86 * t ** 0.8);
    for (const s of [-1, 1]) {
      const l = w * (0.75 + 0.45 * R()),
        h = stufe * (0.75 + 0.35 * R()) * (luft ? 0.62 : 1);
      c.fillStyle = s < 0 ? (R() < 0.72 ? licht : dunkel) : R() < 0.85 ? dunkel : licht;
      c.beginPath();
      c.moveTo(x, y - h * 0.5);
      c.quadraticCurveTo(x + s * l * 0.6, y - h * 0.1, x + s * l, y + h * (0.55 + 0.3 * R()));
      c.quadraticCurveTo(x + s * l * 0.5, y + h * 0.75, x, y + h * 0.55);
      c.fill();
    }
  }
}

// Hohe Zypresse: links eine glatte, von der Sonne aufgehellte Haelfte, rechts dunkle Astbueschel, zwischen denen oben der Himmel
// durchscheint und die nach unten zu einem gezackten Rand zusammenwachsen. bl/br = Breite unten links und rechts der Achse
export function zypresse(
  c,
  x,
  y0,
  y1,
  bl,
  br,
  { hell = ['#7db3c6', '#6aa5b1', '#5f98a3', '#44767c'], dunkel = ['#24506a', '#2f5a6e', '#356470'], seed = 5, stufe = 6.2 } = {},
) {
  const R = rng(seed),
    h = y1 - y0,
    links = (t) => bl * (0.1 + 0.9 * Math.min(1, t * 1.25) ** 0.85),
    rechts = (t) => br * (0.16 + 0.84 * t ** 0.9),
    farbe = (l, t) => {
      const u = Math.min(0.999, t) * (l.length - 1),
        i = u | 0,
        [a, b] = [l[i], l[i + 1]].map((q) => [1, 3, 5].map((k) => parseInt(q.slice(k, k + 2), 16)));
      return css(a.map((v, k) => v + (b[k] - v) * (u - i)));
    };
  const g = c.createLinearGradient(0, y0, 0, y1);
  hell.forEach((f, i) => g.addColorStop(i / (hell.length - 1), f));
  c.save();
  c.lineCap = 'round';
  // rechte Haelfte ab der Mitte als geschlossener dunkler Koerper
  const d = c.createLinearGradient(0, y0 + h * 0.36, 0, y1);
  d.addColorStop(0, 'rgba(60,104,122,0)');
  d.addColorStop(0.35, 'rgba(60,104,122,.85)');
  d.addColorStop(1, 'rgba(52,98,108,1)');
  c.fillStyle = d;
  c.beginPath();
  c.moveTo(x - 1, y0 + h * 0.36);
  for (let t = 0.36; t <= 1.001; t += 0.04) c.lineTo(x + rechts(t) * 0.78, y0 + h * t);
  c.lineTo(x - 1, y1);
  c.fill();
  // helle Haelfte
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x + 0.5, y0 - 7);
  for (let t = 0; t <= 1.001; t += 0.03) c.lineTo(x - links(t) + (R() - 0.5) * 1.4, y0 + h * t);
  c.lineTo(x + 2, y1);
  c.lineTo(x + 2.4, y0);
  c.fill();
  for (let i = 0; i < 90; i++) {
    const t = R(),
      u = R();
    c.strokeStyle = R() < 0.5 ? 'rgba(160,214,216,.22)' : 'rgba(54,104,116,.2)';
    c.lineWidth = 1 + R();
    c.beginPath();
    c.moveTo(x - links(t) * u, y0 + h * t);
    c.lineTo(x - links(t) * u * 1.05, y0 + h * t + 5 + 8 * R());
    c.stroke();
  }
  // Astbueschel
  for (let y = y0 + 3; y < y1; y += stufe) {
    const t = (y - y0) / h,
      w = rechts(t) * (0.86 + 0.28 * R()),
      s = stufe * (0.9 + 0.3 * R()),
      a = x + 1 + (t > 0.45 ? w * 0.35 : 0);
    c.strokeStyle = `rgba(214,238,250,${0.5 * (1 - t)})`;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(a, y + s * 0.5);
    c.quadraticCurveTo(x + w * 0.7, y + s * 0.2, x + w * 0.96, y + s * 0.95);
    c.stroke();
    c.fillStyle = farbe(dunkel, t);
    c.beginPath();
    c.moveTo(a, y);
    c.quadraticCurveTo(x + w * 0.62, y - s * 0.62, x + w, y + s * 0.66);
    c.quadraticCurveTo(x + w * 0.7, y + s * 0.12, a, y + s * 0.42);
    c.fill();
  }
  c.restore();
}

// Wiesenstreifen: hohes gelbes Gras mit einzelnen Halmen und Bluetenpunkten
export function wiese(c, x0, x1, y0, y1, { oben = '#eceec6', unten = '#c4de8c', halme = 260, dunkel = 90, seed = 5 } = {}) {
  const R = rng(seed),
    g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, oben);
  g.addColorStop(0.45, '#dfe6b0');
  g.addColorStop(1, unten);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x0, y1);
  for (let x = x0; x <= x1; x += 3) c.lineTo(x, y0 + (R() - 0.3) * 2.6);
  c.lineTo(x1, y1);
  c.fill();
  for (let i = 0; i < halme; i++) {
    const x = x0 + R() * (x1 - x0),
      y = y0 + (0.25 + 0.75 * R()) * (y1 - y0),
      h = (0.25 + 0.5 * R()) * Math.min(14, y1 - y0);
    c.strokeStyle = ['rgba(244,240,190,.6)', 'rgba(205,214,110,.55)', 'rgba(170,190,90,.5)', 'rgba(222,226,150,.6)'][(R() * 4) | 0];
    c.lineWidth = 0.7 + R() * 1.1;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + (R() - 0.5) * 2, y - h * 0.6, x + (R() - 0.5) * 4, y - h);
    c.stroke();
  }
  for (let i = 0; i < dunkel; i++) {
    const x = x0 + R() * (x1 - x0),
      y = y0 + (0.4 + 0.55 * R()) * (y1 - y0),
      h = 1.5 + 4 * R();
    c.fillStyle = `rgba(${92 + 40 * R()},${104 + 30 * R()},${60 + 20 * R()},${0.35 + 0.4 * R()})`;
    c.fillRect(x, y - h, 0.9 + R() * 1.1, h);
  }
}

// Strommast als Bild: Breite 1 = Quertraeger; mit Trafo am Hauptmast
export function mast(c, b, h, { trafo = false, dick = 0.075, farbe = '#33404a', saum = 0.4 } = {}) {
  const x = b * 0.5,
    d = b * dick,
    q = h * 0.066,
    stiel = (l, r, f) => {
      c.fillStyle = f;
      c.beginPath();
      c.moveTo(x + l * 0.8, 1);
      c.lineTo(x + r * 0.8, 1);
      c.lineTo(x + r * 1.15, h);
      c.lineTo(x + l * 1.15, h);
      c.fill();
    };
  // heller Saum links, wie von einem breiten Pinsel stehen gelassen
  c.save();
  c.filter = `blur(${b * 0.008}px)`;
  stiel(-d * 0.85, 0, `rgba(226,238,248,${saum})`);
  c.restore();
  const g = c.createLinearGradient(x - d * 0.5, 0, x + d * 0.5, 0);
  g.addColorStop(0, '#5b6f84');
  g.addColorStop(0.3, farbe);
  g.addColorStop(1, farbe);
  stiel(-d * 0.5, d * 0.5, g);
  // Quertraeger, nach rechts leicht fallend, mit kurzen Isolatoren
  const bar = (u) => q + (u - 0.5) * b * 0.05;
  c.strokeStyle = farbe;
  c.lineWidth = h * 0.0085;
  c.beginPath();
  c.moveTo(b * 0.13, bar(0.13));
  c.lineTo(b * 0.87, bar(0.87));
  c.stroke();
  c.lineWidth = b * 0.018;
  c.beginPath();
  for (const u of [0.17, 0.33, 0.62, 0.83]) {
    c.moveTo(b * u, bar(u));
    c.lineTo(b * u, bar(u) - b * 0.065);
  }
  c.stroke();
  if (trafo) {
    const l = x - b * 0.27,
      t = c.createLinearGradient(l, 0, l + b * 0.22, 0);
    t.addColorStop(0, '#8fa0bb');
    t.addColorStop(0.45, '#66728f');
    t.addColorStop(1, '#3a4660');
    c.fillStyle = t;
    c.beginPath();
    c.roundRect(l, h * 0.235, b * 0.22, h * 0.1, b * 0.02);
    c.fill();
    c.fillStyle = 'rgba(40,52,76,.7)';
    c.fillRect(l, h * 0.235, b * 0.22, h * 0.005);
  }
}

// Durchhaengende Leitung zwischen zwei Punkten als Linienzug; von/bis = sichtbares Stueck (0..1)
export function leitung(a, b, durchhang, { n = 24, von = 0, bis = 1 } = {}) {
  const p = [];
  for (let i = 0; i <= n; i++) {
    const t = von + ((bis - von) * i) / n;
    p.push(new THREE.Vector3().lerpVectors(a, b, t).add(new THREE.Vector3(0, -4 * durchhang * t * (1 - t), 0)));
  }
  return new THREE.BufferGeometry().setFromPoints(p);
}
