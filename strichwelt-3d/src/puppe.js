// Puppe: Strichfigur in Bildpunkten (720x1280-Raster). Kopfblaetter + Rumpf + Schlauchglieder.
// Alles wird als weiche Vektorform auf eine Canvas gezeichnet; die Folie stellt sie bildparallel in die 3D-Szene.
import * as THREE from 'three';
import { BLATT } from './koepfe.js';
import { KOPF, RUMPF } from './spuren.js';

export const TUSCHE = '#271922';

// ---------- Farbausgleich ----------
// Umkehrung der Bildendstufe (engine.js mFinal), damit gemessene Endfarben direkt eingetragen werden koennen.
const T = 1.7; // Materialhelligkeit; Canvas-Farben liegen dadurch unter 1
const zuLin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  zuS = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055),
  grau = (a) => 0.3 * a[0] + 0.59 * a[1] + 0.11 * a[2],
  k01 = (v, m = 1) => Math.min(m, Math.max(0, v));
let stufe = { sat: 1.14, con: 1.07, lift: [0, 0.004, 0.03] };
const merk = new Map();
export function setzeStufe(look) {
  stufe = { ...stufe, ...look };
  merk.clear();
}
export function farbe(hex, alpha = 1) {
  const key = hex + alpha;
  if (merk.has(key)) return merk.get(key);
  const n = parseInt(hex.slice(1), 16),
    ziel = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
  let a = ziel;
  for (let i = 0; i < 12; i++) {
    const l = grau(a);
    const x = ziel.map((v, j) => (v - stufe.lift[j] * (1 - l) - 0.5) / stufe.con + 0.5);
    const lx = grau(x);
    a = x.map((v) => k01(lx + (v - lx) / stufe.sat));
  }
  const c = a.map((v) => {
    let y = zuLin(v);
    if (y > 0.75) y = 0.75 - Math.log(1 - k01((y - 0.75) / 0.25, 0.8)) / 1.6;
    return Math.round(k01(zuS(y / T)) * 2550) / 10;
  });
  const s = `rgba(${c.join(',')},${alpha})`;
  merk.set(key, s);
  return s;
}

// ---------- Pfade ----------
const les = new Map();
function pfad(s) {
  if (typeof s !== 'string') return s;
  let p = les.get(s);
  if (!p) {
    const z = (s.match(/-?\d+/g) || []).map(Number);
    p = [];
    let x = 0,
      y = 0;
    for (let i = 0; i < z.length; i += 2) p.push([(x += z[i]) / 600, (y += z[i + 1]) / 600]);
    p.zahlen = z;
    les.set(s, p);
  }
  return p;
}
// geschlossene weiche Kurve durch Punkte; Knicke ueber 'ecke' (Bogenmass) bleiben spitz
export function kurve(c, P, ecke = 0.85, zu = true) {
  const n = P.length;
  if (n < 3) return;
  const L = zu ? n : n - 1;
  const E = [];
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
      f = E[i % L];
    const w = Math.acos(Math.max(-1, Math.min(1, e[0] * f[0] + e[1] * f[1])));
    if (w > ecke) return null;
    // laengere Kante bestimmt die Richtung staerker (wie Kreisbogen)
    const u = f[2] / (e[2] + f[2]);
    const x = e[0] * u + f[0] * (1 - u),
      y = e[1] * u + f[1] * (1 - u),
      l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  });
  c.moveTo(...P[0]);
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
const form = (c, P, f, ecke) => {
  c.beginPath();
  kurve(c, P, ecke);
  c.fillStyle = f;
  c.fill();
};
function verlauf(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [u, h, a] of stops) g.addColorStop(u, farbe(h, a));
  return g;
}

// ---------- Kopf ----------
// Farbsaetze (gemessen): stufen = Haarfarben dunkel -> hell passend zu den Haarstufen der Blaetter, haut = Grund + Schattenton,
// straehne = [dunkle Linie, helle Linie, Staerke bei voller Deckung dunkel, hell]
export const KOPFFARBEN = {
  daleInnen: {
    stufen: ['#442d2a', '#523731', '#5c4039', '#674a42', '#715249', '#7f5d50', '#906a5d', '#976f60'],
    straehne: ['#2a1c1c', '#b09488', 5, 9],
    glanz: '#f6e2da',
    haut: '#fcf9f5',
    schatten: '#e4dae6',
    zug: '#1e1516',
    rand: '#29181e',
    weich: 0.045, // Haarstufen weicher ineinander
  },
  dale: {
    stufen: ['#3b2826', '#523834', '#5b403c', '#654a45', '#6e524c', '#785e56', '#87685c', '#a18a84'],
    straehne: ['#241817', '#a58c80', 5, 9],
    glanz: '#f3dfd8',
    // Seitenhaar links: Farbe (und Deckung) je Winkel im Kopfmass, gemessen
    seite: {
      beige: [
        [172, '#8f7062'],
        [180, '#956f61'],
        [192, '#907673'],
        [205, '#8c7470'],
        [216, '#7b635f'],
        [228, '#5a4644'],
        [240, '#3c272d'],
      ],
      trenn: [
        [186, '#8b6b5e', 0.6],
        [198, '#75534a'],
        [212, '#5f443f'],
        [236, '#4c3632'],
      ],
      kante: [
        [184, '#8a695d', 0.2],
        [196, '#7d6055', 0.7],
        [210, '#5f463e', 0.9],
        [222, '#4a322c'],
        [285, '#3a2220'],
      ],
      // ab 8.3 s liegt hier das Gesicht an, die Kante laeuft nach unten aus
      kanteOffen: [
        [198, '#c9b3a6', 0],
        [206, '#b89f92', 0.55],
        [216, '#8d7267', 0.8],
        [224, '#4a322c'],
        [285, '#3a2220'],
      ],
      band: [
        [182, '#9a7a6e'],
        [190, '#d0b3a6'],
        [197, '#eedcd1'],
        [203, '#fcefe4'],
        [222, '#fdebe4'],
        [240, '#f5dfd9'],
        [262, '#f3dfdd'],
        [272, '#e8d6d4'],
        [284, '#c9b2b2'],
      ],
    },
    haut: '#fdf9f5',
    schatten: '#e5dae6',
    zug: '#1d1113',
    mund: '#3c1521',
    rand: '#29181f',
  },
  daleFern: {
    stufen: ['#43312f', '#4f3a37', '#58413e', '#624a47', '#6a5351', '#755e5b', '#7e6e6b', '#a08e8a'],
    straehne: ['#3a2c2a', '#b7a49e', 6, 18],
    glanz: '#ecdcd6',
    haut: '#fdf8f7',
    schatten: '#eee0ec',
    links: true,
    streif: [[-1.85, 0.05, 0.87, 0.17, '#eddcd5', 0.8]],
    zunge: '#8a5862',
    zug: '#2b2322',
    mund: '#30191f',
    rand: '#1c1413',
    saum: '#ddd4d2',
  },
  // beim Reissschwenk dicht vor der Kamera: helleres Haar, blaue Aussenlinie
  daleNah: {
    stufen: ['#4a4a92', '#52529a', '#5a5aa2', '#6462a8', '#6e6aae', '#7a74b4', '#857eba', '#8f8ac4'],
    straehne: ['#2f356c', '#9fa6dc', 5, 9],
    glanz: '#bfc6f6',
    haut: '#dfe5ff',
    schatten: '#cbd3fd',
    zug: '#2b3064',
    rand: '#3a4494',
  },
  // derselbe weiter weg: kaum Kopflinie, dafuer die dunkelblaue Haarbahn rechts
  daleGlas: {
    a050: {
      stufen: ['#6b72b8', '#8d9de6', '#cdd5f8'],
      haut: '#d7e6fe',
      schatten: '#cbd6f8',
      zug: '#2a3060',
      linie: '#2c3163',
      rand: '#36508f',
      dick: 0.012,
    },
    a062: {
      stufen: ['#6973bd', '#7f97ea', '#a9b7ec', '#bccaf8'],
      haut: '#d6e7ff',
      schatten: '#c9d3f7',
      zug: '#282d58',
      linie: '#282d5c',
      rand: '#475aa0',
      dick: 0.012,
    },
  },
  kind: {
    stufen: ['#542e19', '#6f3a1e', '#7f4425', '#914f2b', '#a45a30', '#b16235', '#c67341'],
    straehne: ['#3f180a', '#d08a54', 6, 20],
    seitenlicht: [
      [0, '#f09b5f', 0.46],
      [0.15, '#f09b5f', 0.3],
      [0.25, '#f09b5f', 0.14],
      [0.33, '#f09b5f', 0],
      [0.7, '#aa5028', 0],
      [0.82, '#aa5028', 0.15],
    ],
    glanz: [
      [0, '#f0b885'],
      [0.12, '#ffe6bd'],
      [0.5, '#ffe9c8'],
      [0.85, '#fff0d4'],
      [1, '#fde0c4'],
    ],
    // ab 9.45 s schmales helles Seitenhaar links, wie bei Dale
    seite: {
      flaeche: '#c57f5b',
      beige: [
        [190, '#cf8a72'],
        [200, '#d8996f'],
        [215, '#c48a68'],
        [226, '#94654c'],
        [238, '#4a2c1e'],
      ],
      trenn: [
        [198, '#9c5c42', 0.4],
        [208, '#8a4e36'],
        [228, '#a0603e', 0.7],
      ],
      kanteOffen: [
        [188, '#3a2019', 0.5],
        [193, '#241310'],
        [240, '#241310'],
      ],
      band: [
        [191, '#eeb798'],
        [199, '#fad8ba'],
        [212, '#fde6cc'],
        [250, '#fdebcf'],
        [278, '#fbe6cd'],
        [291, '#d9ab88'],
      ],
    },
    haut: '#fdf9f6',
    schatten: '#e6dce6',
    zug: '#190f10',
    mund: '#30151a',
    rand: '#271a20',
  },
  kindPkw: {
    stufen: ['#623c57', '#6e4b61', '#8f5868', '#a4656f', '#ad7077', '#c28892'],
    straehne: ['#421a30', '#bf8f98', 5, 20],
    seitenlicht: [
      [0, '#ebd2dc', 0.36],
      [0.12, '#ebd2dc', 0.28],
      [0.25, '#ebd2dc', 0.05],
      [0.35, '#ebd2dc', 0],
    ],
    glanz: [
      [0, '#dea6b3'],
      [0.25, '#f0c2cc'],
      [0.6, '#f8ddeb'],
      [1, '#fdeefb'],
    ],
    haut: '#eff0ff',
    schatten: '#d0cef2',
    zug: '#29213f',
    zunge: '#4a3f5a',
    rand: '#2a2247',
  },
  // derselbe aus der Ferne (Einstellung B, bis 3.33 s): Haar fast weiss, das Braun waechst von rechts herein
  kindFern: {
    g058: { stufen: ['#f3f0fc'], haut: '#f8f6ff', schatten: '#e6e4f5', zug: '#b0adbf', zunge: '#c2bfd0', rand: '#1c1b31', dick: 0.05 },
    g065: {
      stufen: ['#f4e8f8', '#927c94', '#5d526d'],
      haut: '#f8f6ff',
      schatten: '#e6e4f5',
      zug: '#8f8898',
      zunge: '#8f8898',
      rand: '#1f1a30',
      dick: 0.03,
    },
    g071: {
      stufen: ['#f3e4f5', '#8c738d', '#665877'],
      haut: '#f8f6ff',
      schatten: '#e4e2f5',
      zug: '#312c40',
      zunge: '#312c40',
      rand: '#1c1730',
      dick: 0.012,
    },
    g078: {
      stufen: ['#f2e0f0', '#906785', '#78607f'],
      haut: '#f8f6ff',
      schatten: '#e0def4',
      zug: '#1f1b2d',
      zunge: '#1f1b2d',
      rand: '#1a162a',
      dick: 0.012,
    },
    g093: {
      stufen: ['#5a4670', '#83587a', '#9c6480', '#aa6c81'],
      glanz: '#f5dcea',
      haut: '#f8f5ff',
      schatten: '#dedcf4',
      zug: '#17131f',
      zunge: '#17131f',
      rand: '#1c172e',
      dick: 0.012,
    },
  },
  // wuetender Fahrer im Schatten der Scheibe ...
  wut: {
    stufen: ['#383c6d', '#404577', '#494a79', '#5b5385', '#675c8c', '#746a98'],
    straehne: ['#3a3766', '#8d80ac', 8, 14],
    glanz: '#dad0fb',
    haut: '#d6d9fc',
    schatten: '#b9bff6',
    zug: '#1d1d45',
    zunge: '#4c4a76',
    rand: '#363f85',
  },
  // ... und davor, solange der Himmel sich in ihr spiegelt (bis 9.47 s)
  wutHell: {
    stufen: ['#435891', '#4d63a0', '#5c6db8', '#6d79bc', '#7b83bd', '#8a95c0'],
    straehne: ['#46549a', '#9aa6dc', 8, 14],
    glanz: '#e0e8ff',
    haut: '#dbe9fe',
    schatten: '#c8d7ff',
    zug: '#20224a',
    zunge: '#4a4d7c',
    rand: '#4a5aa2',
  },
};
// dreht Kopfpunkte wie auf einer Kugel (gier = links/rechts, nick = hoch/runter)
export function drehe(P, gier = 0, nick = 0) {
  if (!gier && !nick) return P;
  const cg = Math.cos(gier),
    sg = Math.sin(gier),
    cn = Math.cos(nick),
    sn = Math.sin(nick);
  return P.map(([x, y]) => {
    const r2 = x * x + y * y;
    if (r2 >= 0.98) return [x, y];
    const z = Math.sqrt(1 - r2);
    const x1 = x * cg + z * sg,
      z1 = z * cg - x * sg;
    return [x1, y * cn + z1 * sn];
  });
}
// gefuellter Mund: mit Zunge oder als volle, breite Form in der unteren Kopfhaelfte
function offenerMund(P, w, z) {
  const x = P.map((p) => p[0]),
    y = P.map((p) => p[1]),
    b = Math.max(...x) - Math.min(...x),
    h = Math.max(...y) - Math.min(...y);
  if (b < 0.2 || h < 0.1 || (Math.max(...y) + Math.min(...y)) / 2 < 0.2) return false;
  if (z.length) return true;
  const A = P.reduce((a, [px, py], i) => a + px * P[(i + 1) % P.length][1] - py * P[(i + 1) % P.length][0], 0) / 2;
  return !w.length && Math.abs(A) > 0.6 * b * h;
}
export function kopf(c, name, { x, y, r, dreh = 0, gier = 0, nick = 0, alpha = 1, zuege }, f, res = 2) {
  const b = BLATT[name];
  if (!b) return;
  const P = (s) => drehe(pfad(s), gier, nick);
  const pxE = 1 / r; // 1 Bildpunkt in Kopfeinheiten
  c.save();
  c.globalAlpha *= alpha;
  c.translate(x, y);
  c.rotate(dreh);
  c.scale(r, r);
  const aus = pfad(b.a);
  if (f.saum) {
    c.save();
    c.translate(1.3 * pxE, -0.2 * pxE);
    c.beginPath();
    kurve(c, aus);
    c.lineWidth = 1 * pxE;
    c.strokeStyle = farbe(f.saum, 0.55);
    c.stroke();
    c.restore();
  }
  form(c, aus, farbe(f.rand));
  for (const s of b.x || []) form(c, P(s), farbe(f.rand), 0.12);
  // Haar
  const H = P(b.h);
  const mitWeich = (px, fn) => {
    c.save();
    c.filter = `blur(${(px * res).toFixed(2)}px)`;
    fn();
    c.restore();
  };
  c.save();
  c.beginPath();
  kurve(c, H, 0.7);
  c.clip();
  c.fillStyle = farbe(f.stufen[0]);
  c.fillRect(-1.2, -1.2, 2.4, 2.4);
  // Haarstufen dunkel -> hell, weich ineinander
  b.d.forEach((stufe, i) => {
    if (!stufe.length) return;
    mitWeich((f.weich || 0.022) * r, () => {
      for (const s of stufe) form(c, P(s), farbe(f.stufen[Math.min(i + 1, f.stufen.length - 1)]), 1.2);
    });
  });
  // Seitenlicht: gemessener Rest zwischen Stufen und Original, quer ueber den Kopf
  if (f.seitenlicht) {
    c.fillStyle = verlauf(c, -1, 0, 1, 0, f.seitenlicht);
    c.fillRect(-1.2, -1.2, 2.4, 2.4);
  }
  // feine Straehnen, zu den Enden hin duenner
  for (let i = 0, l = pfad(b.l).zahlen; i < l.length; i += 7) {
    const [x0, y0, mx, my, ex, ey, k] = l.slice(i, i + 7).map((v, j) => (j < 6 ? v / 600 : v / 10)),
      Q = drehe(
        [
          [x0, y0],
          [x0 + mx, y0 + my],
          [x0 + ex, y0 + ey],
        ],
        gier,
        nick,
      ),
      dunkel = k > 0,
      voll = Math.abs(k) / f.straehne[dunkel ? 2 : 3],
      h = 0.8 * pxE * Math.max(1, Math.min(2, voll)),
      dx = Q[2][0] - Q[0][0],
      dy = Q[2][1] - Q[0][1],
      l1 = Math.hypot(dx, dy) || 1,
      nx = (-dy / l1) * h * 1.5,
      ny = (dx / l1) * h * 1.5,
      sx = 2 * Q[1][0] - (Q[0][0] + Q[2][0]) / 2,
      sy = 2 * Q[1][1] - (Q[0][1] + Q[2][1]) / 2;
    c.beginPath();
    c.moveTo(...Q[0]);
    c.quadraticCurveTo(sx + nx, sy + ny, ...Q[2]);
    c.quadraticCurveTo(sx - nx, sy - ny, ...Q[0]);
    c.fillStyle = farbe(f.straehne[dunkel ? 0 : 1], Math.min(1, voll));
    c.fill();
  }
  mitWeich(0.35, () => {
    if (!f.glanz) return;
    const ton = f.glanz[0] === '#' ? farbe(f.glanz) : verlauf(c, -0.98, 0, 0.1, 0, f.glanz);
    for (const s of b.s) form(c, P(s), ton, 0.8);
  });
  c.restore();
  // Gesicht mit weichem Schattenton am unteren Rand
  const G = P(b.g);
  c.beginPath();
  kurve(c, G, 0.7);
  c.fillStyle = farbe(f.haut);
  c.fill();
  {
    // Lichtmitte links oben: der Ton beginnt bei 0.77 und ist ab 0.95 voll
    const sx = f.links ? 0.16 : -0.16,
      g = c.createRadialGradient(sx, -0.16, 0.76, sx, -0.16, 0.96);
    for (const [u, a] of [
      [0, 0],
      [0.25, 0.16],
      [0.5, 0.5],
      [0.75, 0.84],
      [1, 1],
    ])
      g.addColorStop(u, farbe(f.schatten, a));
    c.fillStyle = g;
    c.fill();
  }
  // heller, waermerer Streif zwischen Haar und Aussenkante rechts oben
  for (const [von, bis, rad, breit, ton, a] of f.streif || [])
    mitWeich(0.03 * r, () => {
      c.save();
      c.beginPath();
      kurve(c, G, 0.7);
      c.clip();
      c.beginPath();
      c.arc(0, 0, rad, von, bis);
      c.lineWidth = breit;
      c.lineCap = 'butt';
      c.strokeStyle = farbe(ton, a);
      c.stroke();
      c.restore();
    });
  if (b.q && f.seite)
    mitWeich(0.35, () => {
      const offen = b.q.length > 4;
      if (offen) form(c, P(b.q[4]), farbe(f.seite.flaeche || f.haut), 0.3);
      ['beige', 'trenn', offen ? 'kanteOffen' : 'kante', 'band'].forEach((teil, i) => {
        const g = c.createConicGradient(0, 0, 0);
        for (const [w, ton, a] of f.seite[teil]) g.addColorStop(w / 360, farbe(ton, a ?? 1));
        form(c, P(b.q[i]), g, 0.6);
      });
    });
  // Ponylinie der Fernblaetter
  for (const s of b.v || []) form(c, P(s), farbe(f.linie || f.rand), 0.8);
  // Haarrest hinter der hellen Kerbe
  for (const s of b.u || []) mitWeich(0.012 * r, () => form(c, P(s), farbe(f.stufen[2]), 0.8));
  // Zuege; zuege = Name eines anderen Blatts, dessen Augen und Mund genommen werden (z.B. Blinzeln)
  for (const [t, w, z, p] of (BLATT[zuege] || b).z) {
    const Z = P(t);
    form(c, Z, farbe(f.zug), 0.8);
    if (f.dick) {
      c.lineWidth = f.dick;
      c.strokeStyle = farbe(f.zug);
      c.stroke();
    }
    if (f.mund && offenerMund(Z, w, z))
      mitWeich(0.4, () => {
        c.clip();
        c.fillStyle = farbe(f.mund);
        c.fill();
        c.lineWidth = 2.6 * pxE;
        c.strokeStyle = farbe(f.zug);
        c.stroke();
      });
    for (const s of w) form(c, P(s), farbe(f.haut), 0.8);
    for (const s of z) form(c, P(s), farbe(f.zunge || '#c05068'), 0.8);
    for (const s of p) form(c, P(s), farbe(f.zug), 0.8);
  }
  if (b.t)
    tropfen(
      c,
      b.t.map((v) => v / 1000),
      b.k && P(b.k),
      pxE,
      name[0] === 'c' && +name.slice(1) > 186
        ? 6
        : name[0] === 'c' && +name.slice(1) < 166
          ? 7
          : (b.grau ?? (name[0] === 'd' && +name.slice(1) > 242 ? 4 : 0)),
      f,
    );
  c.restore();
}
// Schweisstropfen: Spitze -> Boden, wenn gemessen mit eigenem Umriss. art: 0 blau, 1 und 2 grau und halb im Haar versunken,
// 3 blass (Einstellung C), 4 tuerkiser (Dale ab 8.1 s), 5 farblos (Junge aus der Ferne),
// 6 und 7 blass mit dunkler (C ab 6.2 s) und kaum sichtbarer Linie (C bis 5.5 s); Toene quer von links nach rechts
const TROPFEN = [
  ['#e0f6fb', '#c8eefb', '#a9daf4', '#aedaf2', '#c0e2f2'],
  ['#8a7a70', '#97907f', '#a3a6a0', '#97958f', '#8d8a86'],
  ['#7fa0a8', '#97b8c0', '#a9cdd6', '#96bac4', '#86a9b4'],
  ['#fdf6f6', '#faf2f3', '#f6eef0', '#eee6e9', '#e6dde2'],
  ['#dff9fa', '#bff0f7', '#a4e2ee', '#abdfea', '#bfe9ef'],
  ['#bdbad0', '#cfcfe2', '#dcdeee', '#cdcbe0', '#b4afc8'],
  ['#f2f5f3', '#dde8e6', '#cddbd9', '#e2eae7', '#f5f3f1'],
  ['#fdf6f6', '#faf2f3', '#f6eef0', '#eee6e9', '#e6dde2'],
];
function tropfen(c, [x0, y0, x1, y1], umriss, px, art = 0, f) {
  const h = Math.hypot(x1 - x0, y1 - y0),
    w = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2,
    blau = art === 0 || art === 4,
    gedreht = (malen) => {
      c.save();
      c.translate(x0, y0);
      c.rotate(w);
      c.scale(h, h);
      malen();
      c.restore();
    },
    weg = () => {
      c.beginPath();
      if (umriss) return kurve(c, umriss, 0.55);
      gedreht(() => {
        c.moveTo(0, 0);
        c.bezierCurveTo(0.07, 0.27, 0.29, 0.42, 0.29, 0.7);
        c.bezierCurveTo(0.29, 0.89, 0.17, 1, 0, 1);
        c.bezierCurveTo(-0.17, 1, -0.29, 0.89, -0.29, 0.7);
        c.bezierCurveTo(-0.29, 0.42, -0.07, 0.27, 0, 0);
      });
    };
  if (art === 7 && umriss) {
    // C bis 5.5 s: kleiner und oben halb unter den Haaren
    umriss = umriss.map(([x, y]) => [x0 + (x - x0) * 0.72, y0 + (y - y0) * 0.8]);
  } else if (art === 3 && umriss) {
    // C bis 6.2 s: die Spitze steckt unter den Haaren
    umriss = umriss.map(([x, y]) => [x1 + (x - x1) * 0.8, y1 + (y - y1) * 0.72]);
  }
  weg();
  c.lineJoin = 'round';
  if (blau || art === 3 || art > 4) {
    c.lineWidth = blau ? Math.max(0.085, 3.2 * px) : (art === 6 ? 2.3 : 1.6) * px;
    c.strokeStyle = farbe(blau ? f.zug : art === 6 ? '#2c2422' : art === 7 ? '#cbc1bb' : f.tropfenrand || '#7d726e');
    c.stroke();
  }
  c.save();
  c.clip();
  gedreht(() => {
    const quer = [-0.24, -0.12, 0.01, 0.12, 0.24];
    c.fillStyle = verlauf(
      c,
      -0.24,
      0,
      0.24,
      0,
      TROPFEN[art].map((ton, i) => [(quer[i] + 0.24) / 0.48, ton]),
    );
    c.fillRect(-1, -0.5, 2, 2);
    // weicher Schein links unten, am Boden und zur Spitze hin etwas dunkler
    const g = c.createRadialGradient(-0.13, 0.7, 0, -0.13, 0.7, 0.16);
    const schein = blau ? '#f2feff' : art === 5 ? '#fbfcff' : '#d9dcd4';
    g.addColorStop(0, farbe(schein, blau ? 0.75 : art === 5 ? 1 : 0.6));
    g.addColorStop(1, farbe(schein, 0));
    c.fillStyle = g;
    c.fillRect(-1, -0.5, 2, 2);
  });
  if (blau) {
    // heller Innenrand
    weg();
    c.lineWidth = 2.6 * px;
    c.strokeStyle = farbe('#ecfbfe', 0.7);
    c.stroke();
  }
  c.restore();
}

// ---------- Glieder ----------
// Punkte [x,y] = weiche Stuetzstelle, [x,y,R] = Knick mit Rundung R
function strecke(c, P) {
  const lauf = [];
  let a = [P[0]];
  for (let i = 1; i < P.length; i++) {
    a.push(P[i]);
    if (P[i][2] !== undefined && i < P.length - 1) {
      lauf.push(a);
      a = [P[i]];
    }
  }
  lauf.push(a);
  c.beginPath();
  c.moveTo(P[0][0], P[0][1]);
  lauf.forEach((l, j) => {
    const Q = l.map((p) => [p[0], p[1]]);
    const kurz = (p, q, R) => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
        u = Math.min(0.5, R / d);
      return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
    };
    if (j > 0) {
      const R = l[0][2];
      const s = kurz(Q[0], Q[1], R);
      c.quadraticCurveTo(Q[0][0], Q[0][1], s[0], s[1]);
      Q[0] = s;
    }
    if (j < lauf.length - 1) Q[Q.length - 1] = kurz(Q[Q.length - 1], Q[Q.length - 2], l[l.length - 1][2]);
    if (Q.length === 2) c.lineTo(...Q[1]);
    else {
      const n = Q.length;
      for (let i = 0; i < n - 1; i++) {
        const p0 = Q[Math.max(0, i - 1)],
          p1 = Q[i],
          p2 = Q[i + 1],
          p3 = Q[Math.min(n - 1, i + 2)];
        c.bezierCurveTo(
          p1[0] + (p2[0] - p0[0]) / 6,
          p1[1] + (p2[1] - p0[1]) / 6,
          p2[0] - (p3[0] - p1[0]) / 6,
          p2[1] - (p3[1] - p1[1]) / 6,
          p2[0],
          p2[1],
        );
      }
    }
  });
}
// o: farbe, saum [dx,dy,breite,farbe] = heller Lichtrand, innen = feine Innenlinie
export function glied(c, P, w, o = {}) {
  c.save();
  c.lineCap = c.lineJoin = 'round';
  if (o.saum) {
    c.save();
    c.translate(o.saum[0], o.saum[1]);
    strecke(c, P);
    c.lineWidth = w + o.saum[2];
    c.strokeStyle = farbe(o.saum[3], o.saum[4] ?? 1);
    c.stroke();
    c.restore();
  }
  strecke(c, P);
  c.lineWidth = w;
  c.strokeStyle = farbe(o.farbe || TUSCHE);
  c.stroke();
  if (o.innen) {
    c.save();
    c.translate(o.innen[0], o.innen[1]);
    strecke(c, P);
    c.lineWidth = o.innen[2];
    c.strokeStyle = farbe(o.innen[3], o.innen[4] ?? 1);
    c.stroke();
    c.restore();
  }
  c.restore();
}
// Faust als Ring; auge = [dx,dy,rx,ry,winkel]
export function faust(c, [x, y], r, o = {}) {
  c.save();
  c.translate(x, y);
  if (o.saum) {
    c.beginPath();
    c.arc(o.saum[0], o.saum[1], r + o.saum[2] / 2, 0, 7);
    c.fillStyle = farbe(o.saum[3], o.saum[4] ?? 1);
    c.fill();
  }
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fillStyle = farbe(o.farbe || TUSCHE);
  c.fill();
  const a = o.auge === undefined ? [0, 0, 0.17, 0.17, 0] : o.auge;
  if (a) {
    c.rotate(a[4]);
    c.beginPath();
    c.ellipse(a[0] * r, a[1] * r, a[2] * r, a[3] * r, 0, 0, 7);
    c.fillStyle = farbe(o.licht || '#efe3e6');
    c.fill();
    if (o.sichel) {
      c.beginPath();
      c.ellipse((a[0] + 0.05) * r, (a[1] + a[3] * 0.95) * r, a[2] * 0.72 * r, a[3] * 0.62 * r, 0, 0, 7);
      c.fillStyle = farbe(o.farbe || TUSCHE);
      c.fill();
    }
  }
  c.restore();
}

// ---------- Rumpf ----------
// v: hemd (Punkte, Saum von .saum[0] nach .saum[1]), unten (Hosenboden), rand [breite,dx,dy], farben ...
export function rumpf(c, v, M) {
  c.save();
  c.transform(M[0], M[2], M[1], M[3], M[4], M[5]);
  const huelle = [...v.oben, ...v.links, ...v.unten, ...v.rechts];
  const hemd = [...v.oben, ...v.links, ...v.rechts];
  const linie = (w, dx, dy, f, a) => {
    c.save();
    c.translate(dx, dy);
    c.beginPath();
    kurve(c, huelle, 1);
    c.lineWidth = w;
    c.lineJoin = 'round';
    c.strokeStyle = farbe(f, a);
    c.stroke();
    c.restore();
  };
  if (v.saum) linie(...v.saum);
  linie(v.rand[0], v.rand[1], v.rand[2], v.tusche || TUSCHE);
  c.beginPath();
  kurve(c, huelle, 1);
  c.fillStyle = farbe(v.tusche || TUSCHE);
  c.fill();
  // Hose
  const sL = v.links[v.links.length - 1],
    sR = v.rechts[0];
  c.save();
  c.beginPath();
  kurve(c, huelle, 1);
  c.clip();
  if (v.hose) v.hose(c);
  // Guertel
  if (v.guertel) {
    const g = v.guertel;
    c.beginPath();
    kurve(c, g.form, 0.6);
    c.fillStyle = verlauf(c, sL[0], sL[1], sR[0], sR[1], g.farben);
    c.fill();
  }
  c.restore();
  // Hemd
  c.beginPath();
  kurve(c, hemd, v.ecke ?? 0.6);
  c.save();
  c.clip();
  const [ax, ay, bx, by] = v.quer;
  c.fillStyle = verlauf(c, ax, ay, bx, by, v.hemdfarben);
  c.fillRect(ax - 200, ay - 400, 700, 800);
  if (v.streif) {
    c.lineCap = 'round';
    c.save();
    for (const [P, w, f, a, weich = 0.8] of v.streif) {
      c.filter = `blur(${weich}px)`;
      c.beginPath();
      kurve(c, P, 1, false);
      c.lineWidth = w;
      c.strokeStyle = farbe(f, a);
      c.stroke();
    }
    c.restore();
  }
  c.restore();
  // Saumkante
  c.beginPath();
  c.moveTo(...sL);
  c.lineTo(...sR);
  c.lineWidth = v.kante?.[0] ?? 2;
  c.strokeStyle = farbe(v.kante?.[1] ?? '#3a2215');
  c.stroke();
  if (v.extra) v.extra(c);
  c.restore();
}
export function knopf(c, x, y, r, w = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(w);
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fillStyle = farbe('#2a1712');
  c.fill();
  c.beginPath();
  c.arc(0, 0, r * 0.68, 0, 7);
  c.fillStyle = farbe('#f8eef5');
  c.fill();
  c.fillStyle = farbe('#4a3a40');
  for (const s of [-1, 1]) {
    c.beginPath();
    c.arc(s * r * 0.24, 0, r * 0.13, 0, 7);
    c.fill();
  }
  c.restore();
}
// weicher Bodenschatten
export function boden(c, x, y, rx, ry, a = 0.5) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(20,18,30,${a})`);
  g.addColorStop(0.45, `rgba(20,18,30,${a * 0.55})`);
  g.addColorStop(1, 'rgba(20,18,30,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 1, 0, 7);
  c.fill();
  c.restore();
}

// ---------- Verlauf ----------
// Kopfstand zur Zeit t: zwischen Bildern mit gleichem Blatt wird uebergeblendet, sonst gilt das naechste Bild
export function kopfstand(spur, t) {
  const { ab, z } = KOPF[spur];
  const f = Math.min(ab + z.length - 1, Math.max(ab, t * 30)) - ab,
    i = Math.floor(f + 1e-3),
    a = z[i],
    b = z[Math.min(z.length - 1, i + 1)],
    u = Math.max(0, f - i);
  const q = a[0] === b[0] ? a.map((v, k) => (k ? v + (b[k] - v) * u : v)) : u < 0.5 ? a : b;
  return { blatt: q[0], x: q[1], y: q[2], r: q[3], dreh: q[4] };
}
export function rumpfstand(spur, t) {
  const { ab, z } = RUMPF[spur];
  const f = Math.min(ab + z.length - 1, Math.max(ab, t * 30)) - ab,
    i = Math.floor(f + 1e-3),
    b = z[Math.min(z.length - 1, i + 1)],
    u = Math.max(0, f - i);
  return z[i].map((v, k) => v + (b[k] - v) * u);
}
// Schluesselbilder [t, Punkte]; gleiche Punktzahl wird weich verbunden, sonst gesprungen. null = Glied verdeckt
export function gliedstand(K, t) {
  t += 6e-4; // die Zeiten in den Tabellen sind auf drei Stellen gerundet
  let i = 0;
  while (i < K.length - 1 && K[i + 1][0] <= t) i++;
  const a = K[i],
    b = K[i + 1];
  if (!b || t <= a[0] || !a[1] || !b[1] || a[1].length !== b[1].length) return a[1];
  const u = (t - a[0]) / (b[0] - a[0]);
  return a[1].map((p, j) => p.map((v, k) => v + ((b[1][j][k] ?? v) - v) * u));
}

// ---------- Folie ----------
// Zeichenflaeche, die parallel zum Bild steht: ein Bildrechteck wird in fester Tiefe genau gefuellt
export class Folie {
  constructor(w, h, { res = 2.2, ordnung = 2, tiefentest = true, hell = 1, stufen = false } = {}) {
    this.res = res;
    this.cv = document.createElement('canvas');
    this.cv.width = Math.ceil(w * res);
    this.cv.height = Math.ceil(h * res);
    this.w = w;
    this.h = h;
    this.ctx = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    // stufen: Verkleinerungsstufen fuer Folien, die viel kleiner erscheinen als sie gezeichnet sind (sonst zerfallen duenne Linien)
    this.tex.generateMipmaps = stufen;
    this.tex.minFilter = stufen ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, depthTest: tiefentest, fog: false });
    this.mat.color.setScalar(T * hell);
    this.netz = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.mat);
    this.netz.renderOrder = ordnung;
    this.netz.userData.kind = 'figure';
    this.netz.castShadow = this.netz.receiveShadow = false;
    this.netz.frustumCulled = false;
    this.g = new THREE.Group();
    this.g.add(this.netz);
  }
  // malen(c, res) zeichnet in Bildpunkten; x,y = linke obere Ecke im Bild, tiefe = Abstand laengs der Blickachse,
  // breit = Fensterbreite in Bildpunkten (Hoehe folgt aus dem Seitenverhaeltnis der Folie)
  zeige(cam, x, y, tiefe, malen, breit = this.w) {
    const c = this.ctx,
      res = this.cv.width / breit,
      w = breit,
      h = this.cv.height / res;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.clearRect(0, 0, this.cv.width, this.cv.height);
    c.setTransform(res, 0, 0, res, -x * res, -y * res);
    c.save();
    malen(c, res);
    c.restore();
    this.tex.needsUpdate = true;
    cam.updateMatrixWorld();
    const k = (Math.tan((cam.fov * Math.PI) / 360) * tiefe) / 640;
    this.g.position.set((x + w / 2 - 360) * k, (640 - y - h / 2) * k, -tiefe).applyMatrix4(cam.matrixWorld);
    this.g.quaternion.setFromRotationMatrix(cam.matrixWorld);
    this.g.scale.set(w * k, h * k, 1);
    this.g.visible = true;
  }
}
// Abstand laengs der Blickachse, in dem der Bildpunkt (px,py) den Boden trifft
export function bodentiefe(cam, px, py) {
  cam.updateMatrixWorld();
  const d = new THREE.Vector3(px / 360 - 1, 1 - py / 640, 0.5).unproject(cam).sub(cam.position).normalize(),
    v = new THREE.Vector3();
  cam.getWorldDirection(v);
  return (-cam.position.y / d.y) * d.dot(v);
}
export function punkttiefe(cam, p) {
  cam.updateMatrixWorld();
  const v = new THREE.Vector3();
  cam.getWorldDirection(v);
  return new THREE.Vector3().subVectors(p, cam.position).dot(v);
}
// Canvas-Wert -> Endwert ohne Bildendstufe (fuer die Pruefseite fig.html)
export function vorschau(i) {
  let y = zuLin(i / 255) * T;
  if (y > 0.75) y = 1 - Math.exp(-(y - 0.75) * 1.6) * 0.25;
  return zuS(y) * 255;
}

// Zwischenton zweier Kopfpaletten
// ab 6.05 s schaut am rechten Rand noch braunes Haar hervor
KOPFFARBEN.daleFernSeite = {
  ...KOPFFARBEN.daleFern,
  streif: [...KOPFFARBEN.daleFern.streif, [-0.6, 0.12, 0.86, 0.12, '#b98b78', 0.6]],
};
const mischeHex = (a, b, u) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
export function mischeTon(a, b, u) {
  if (u <= 0) return a;
  if (u >= 1) return b;
  const f = { ...a, stufen: a.stufen.map((v, i) => mischeHex(v, b.stufen[i], u)) };
  for (const k of ['glanz', 'haut', 'schatten', 'zug', 'zunge', 'rand']) if (a[k] && b[k]) f[k] = mischeHex(a[k], b[k], u);
  return f;
}
