// Kopf der Strichfigur: leicht unrunde Scheibe, Haarkappe auf einer gedachten Kugel (dadurch drehbar bis zur Rueckansicht),
// Gesichtszuege, Brillen, Huete, Schweiss. Einheit: Kopfradius = 1, y nach unten, Ursprung Kopfmitte.
import {
  TUSCHE, TAU, GR, kl, mi, we, zuf, farbe, verlauf, kreisverlauf, kurve, form, flaeche, vieleck, linie, kreis, pinsel, mhex, dunkler, heller, text,
} from './figur_mal.js';

// ---------- Frisuren ----------
// hl: Haaransatz [Laenge, Breite] in Grad auf der Kugel (0,0 = Gesichtsmitte, Breite nach oben), rundum. vol = Haarfuelle ueber der Kopfkante
const kappe = (vorn, schlaefe, nacken = -40) => [[-180, nacken - 13], [-130, nacken + 7], [-104, schlaefe - 8], ...vorn, [104, schlaefe - 8], [130, nacken + 7]];
export const FRISUREN = {
  dale: { hl: kappe([[-86, -4], [-66, 8], [-50, 20], [-36, 25], [-20, 27], [-6, 25], [8, 24], [22, 26], [36, 27], [50, 20], [66, 8], [84, -8]], -8), vol: 0.0, zack: 0.8, art: 'tolle' },
  kid: { hl: kappe([[-88, -2], [-76, -2], [-62, 8], [-44, 22], [-30, 21], [-14, 24], [2, 22], [16, 25], [30, 19], [46, 17], [60, 10], [76, -2], [88, -10]], -10), vol: 0.0, zack: 1.0, art: 'topf' },
  slick: { hl: kappe([[-88, 0], [-70, 12], [-52, 25], [-36, 31], [-10, 30], [12, 27], [36, 28], [52, 22], [70, 8], [86, -6]], -6), vol: 0.0, zack: 0.15, art: 'glatt' },
  seite: { hl: kappe([[-88, -6], [-70, 6], [-54, 22], [-40, 33], [-26, 32], [-8, 24], [12, 20], [30, 17], [48, 13], [66, 4], [86, -10]], -10), vol: 0.03, zack: 0.5, art: 'seite' },
  lockig: { hl: kappe([[-88, -6], [-70, 4], [-54, 18], [-36, 25], [-16, 27], [4, 26], [24, 25], [44, 18], [62, 4], [86, -10]], -12, -44), vol: 0.09, zack: 2.6, art: 'locken' },
  dutt: { hl: kappe([[-90, -2], [-72, 14], [-52, 28], [-30, 36], [-4, 39], [24, 37], [48, 29], [70, 15], [88, -2]], -4, -34), vol: 0.02, zack: 0.2, art: 'glattzurueck' },
  pferdeschwanz: { hl: kappe([[-90, -4], [-70, 10], [-52, 22], [-34, 30], [-16, 27], [2, 21], [18, 20], [38, 25], [56, 18], [72, 8], [88, -4]], -6, -32), vol: 0.03, zack: 0.6, art: 'seite' },
  lang: { hl: kappe([[-92, -20], [-74, -2], [-56, 16], [-34, 28], [-8, 33], [18, 30], [42, 20], [62, 6], [80, -8], [92, -24]], -30, -60), vol: 0.06, zack: 0.4, art: 'seite', lang: true },
  glatze: { hl: kappe([[-92, -14], [-76, -6], [76, -6], [92, -14]], -16, -36), oben: [[-180, 24], [-110, 20], [-88, 10], [-79, -3], [-71, -18], [71, -18], [79, -3], [88, 10], [110, 20]], vol: 0.05, zack: 0.9, art: 'kranz' },
  zottel: { hl: kappe([[-90, -10], [-72, 2], [-54, 14], [-36, 21], [-18, 22], [0, 23], [18, 24], [36, 21], [54, 12], [72, 0], [88, -14]], -14, -46), vol: 0.07, zack: 3.4, art: 'zottel' },
  kurz: { hl: kappe([[-88, 0], [-72, 12], [-56, 24], [-36, 30], [-12, 31], [12, 31], [36, 30], [56, 23], [72, 10], [88, -2]], -4), vol: 0.0, zack: 0.5, art: 'stoppel' },
  grau: { hl: kappe([[-88, -4], [-70, 0], [-56, 12], [-44, 20], [-28, 13], [-8, 19], [14, 27], [34, 34], [52, 25], [70, 10], [86, -4]], -6), vol: 0.02, zack: 0.7, art: 'welle' },
  tuft: { hl: kappe([[-90, 10], [-60, 30], [-30, 44], [0, 47], [30, 44], [60, 30], [90, 10]], 6, -20), vol: 0.0, zack: 0.4, art: 'stoppel' },
  ohne: { hl: null, vol: 0, zack: 0, art: '' },
};
const glattwert = (K, x) => {
  // periodische weiche Interpolation
  const n = K.length;
  let i = n - 1;
  while (i > 0 && K[i][0] > x) i--;
  const g = (j) => {
      const m = ((j % n) + n) % n,
        um = Math.floor(j / n);
      return [K[m][0] + 360 * um, K[m][1]];
    },
    a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2),
    u = kl((x - b[0]) / (d[0] - b[0] || 1)),
    m1 = ((d[1] - a[1]) / (d[0] - a[0])) * (d[0] - b[0]),
    m2 = ((e[1] - b[1]) / (e[0] - b[0])) * (d[0] - b[0]),
    u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * d[1] + (u3 - u2) * m2;
};

// ---------- Kugelabbildung ----------
export function kugel(gier, nick) {
  const cg = Math.cos(gier), sg = Math.sin(gier), cn = Math.cos(nick), sn = Math.sin(nick),
    dreh = (x, y, z) => {
      const x1 = x * cg + z * sg, z1 = z * cg - x * sg;
      return [x1, y * cn + z1 * sn, z1 * cn - y * sn];
    };
  return {
    dreh,
    // Laenge/Breite in Grad
    lb: (l, b) => dreh(Math.cos(b * GR) * Math.sin(l * GR), -Math.sin(b * GR), Math.cos(b * GR) * Math.cos(l * GR)),
    // Punkt der Gesichtsebene (Vorderansicht)
    g: (x, y) => {
      const r2 = Math.min(0.985, x * x + y * y), p = dreh(x, y, Math.sqrt(1 - r2));
      if (p[2] < 0) {
        const l = Math.hypot(p[0], p[1]) || 1, k = (1 + 0.6 * -p[2]) / l;
        return [p[0] * k, p[1] * k, p[2]];
      }
      return p;
    },
  };
}

export function kopfumriss(k = 1, dx = 0, dy = 0, saat = 0, n = 56) {
  const P = [];
  for (let i = 0; i < n; i++) {
    const w = (i / n) * TAU, r = k * rho(w, saat);
    P.push([Math.cos(w) * r + dx, Math.sin(w) * r + dy]);
  }
  return P;
}
export const rho = (w, saat = 0) => 1 + 0.012 * Math.cos(2 * w + saat) + 0.008 * Math.cos(3 * w + 1.1 + saat * 2) + 0.004 * Math.cos(5 * w + 0.4 + saat);

// ---------- Haarflaeche ----------
function haarflaeche(F, K, S, { linie: hl = F.hl, vol = F.vol, einwaerts = 0 } = {}) {
  const lauf = [], n = 144;
  for (let i = 0; i < n; i++) {
    const l = -180 + (i / n) * 360, z = F.zack, q = Math.max(0, Math.cos(l * GR * 0.9));
    // Strähnenkante: unregelmaessige Zacken, vorn staerker
    let d = 0;
    if (z) {
      const a = l / 7.5 + S.saat * 3, j = Math.floor(a), f = a - j, h0 = zuf(j, 3), h1 = zuf(j + 1, 3);
      d = z * (0.35 + q) * (F.art === 'zottel' || F.art === 'locken' ? (f < 0.7 ? f / 0.7 : (1 - f) / 0.3) * (0.7 + h0 * 0.9) * -1.6 : (mi(h0, h1, f * f * (3 - 2 * f)) - 0.5) * 3.4);
    }
    const p = S.k.lb(l, glattwert(hl, l) + d);
    lauf.push(p);
  }
  let best = null;
  for (let s = 0; s < n; s++) {
    if (!(lauf[s][2] > 0) || lauf[(s + n - 1) % n][2] > 0) continue;
    let m = 0;
    while (m < n && lauf[(s + m) % n][2] > 0) m++;
    if (!best || m > best[1]) best = [s, m];
  }
  if (!best) return lauf.every((p) => p[2] > 0) ? { P: lauf.map((p) => [p[0], p[1]]), kante: lauf.map((p) => [p[0], p[1]]), zu: true } : lauf[0][2] > 0 || S.k.lb(0, 90)[2] < -0.5 ? null : { P: bogen(1.7, -1.7), kante: [] };
  const U = [];
  for (let i = 0; i < best[1]; i++) {
    const p = lauf[(best[0] + i) % n], r = rho(Math.atan2(p[1], p[0]), S.saat);
    U.push([p[0] * r, p[1] * r]);
  }
  const wi = (p) => {
      let d = Math.atan2(p[1], p[0]) + Math.PI / 2;
      if (d > Math.PI) d -= TAU;
      return d;
    },
    dA = wi(U[0]), dB = wi(U[U.length - 1]);
  function bogen(b, a) {
    const B = [], m = Math.max(6, Math.ceil(Math.abs(b - a) / 0.045));
    for (let i = 0; i <= m; i++) {
      const u = i / m, d = mi(b, a, u), w = d - Math.PI / 2, env = Math.pow(Math.sin(Math.PI * kl(u)), 0.45);
      let r = rho(w, S.saat) - einwaerts * env + vol * env * (0.8 + 0.2 * Math.cos(d));
      if (F.art === 'locken') r += 0.022 * env * Math.abs(Math.sin(d * 9.3 + S.saat)) + 0.012 * env * Math.sin(d * 5.1);
      if (F.art === 'zottel') {
        const a2 = d * 7.6 + 0.4, f = a2 - Math.floor(a2);
        r += env * 0.045 * (f < 0.75 ? f / 0.75 : (1 - f) / 0.25) * (0.5 + zuf(Math.floor(a2), 7));
      }
      if (F.art === 'kranz') r += 0.018 * env * Math.abs(Math.sin(d * 11));
      // Fahrtwind: die Kontur schlaegt auf der Leeseite aus
      if (S.wind) {
        const lee = kl(Math.sin(d) * Math.sign(S.wind) * 0.8 + 0.45), f = d * 6 - S.t * 9;
        r += env * Math.abs(S.wind) * lee * (0.05 + 0.07 * Math.max(0, Math.sin(f)) + 0.03 * Math.sin(f * 2.3));
      }
      B.push([Math.cos(w) * r, Math.sin(w) * r]);
    }
    return B;
  }
  return { P: [...U, ...bogen(dB, dA)], kante: U, dA, dB };
}
const weg = (c, P, zu = true) => {
  c.beginPath();
  P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  if (zu) c.closePath();
};
// Straehne auf der Kugel
function straehne(c, S, a, b, w, f, al = 1, spitz = [0.1, 0.2], bieg = 0) {
  const P = [];
  for (let i = 0; i <= 9; i++) {
    const u = i / 9, p = S.k.lb(mi(a[0], b[0], u) + bieg * Math.sin(Math.PI * u), mi(a[1], b[1], u));
    if (p[2] < 0.03) {
      if (P.length > 2) break;
      P.length = 0;
      continue;
    }
    P.push([p[0], p[1]]);
  }
  if (P.length > 2) pinsel(c, P, w, f, { a: al, spitz });
}
const bogenstrich = (c, r, w0, w1, w, f, a = 1, spitz = [0.1, 0.1]) => {
  const P = [];
  for (let i = 0; i <= 16; i++) {
    const q = mi(w0, w1, i / 16) * GR;
    P.push([Math.cos(q) * r, Math.sin(q) * r]);
  }
  pinsel(c, P, w, f, { a, spitz });
};

function haarmalen(c, F, H, S) {
  const { ton, gl } = S, fein = S.px > 26;
  c.save();
  weg(c, H.P);
  c.clip();
  const L = S.licht.seite || -1;
  // Grundverlauf: Lichtseite heller und waermer, Schattenseite fast schwarzbraun
  c.fillStyle = verlauf(c, L * 1.05, -0.35, -L * 1.0, 0.1, [[0, ton.hell], [0.18, ton.hell2], [0.42, ton.mitte], [0.72, ton.tief], [1, ton.dunkel]]);
  c.fillRect(-1.6, -1.6, 3.2, 3.2);
  // Schatten unter der Oberkante und Abdunkeln zum Ansatz
  c.fillStyle = kreisverlauf(c, L * 0.12, 0.12, 0.72, 1.12, [[0, ton.dunkel, 0], [0.62, ton.dunkel, 0.08], [1, ton.dunkel, 0.72]]);
  c.fillRect(-1.6, -1.6, 3.2, 3.2);
  const sch = 0.0115 * (S.px > 150 ? 0.85 : 1.15);
  if (F.art === 'tolle') {
    // Stirntolle: hellerer Schopf mit Scheitelglanz, rechts davon dunkel
    const T = [];
    for (let i = 0; i <= 10; i++) T.push(S.k.lb(mi(20, 26, i / 10), mi(24, 66, i / 10)));
    if (T[3][2] > 0) {
      c.save();
      const Q = [...T.filter((p) => p[2] > -0.1)];
      for (let i = 0; i <= 10; i++) { const p = S.k.lb(mi(30, 100, i / 10), 72); Q.push(p); }
      for (let i = 0; i <= 12; i++) { const p = S.k.lb(mi(104, 20, i / 12), -14 + 40 * we(100, 40, mi(104, 20, i / 12))); Q.push(p); }
      weg(c, Q);
      c.fillStyle = farbe(ton.dunkel, 0.62);
      c.fill();
      c.restore();
      if (S.px > 14) pinsel(c, T.slice(3, 9).filter((p) => p[2] > 0), 0.028, gl, { a: 0.85, spitz: [0.3, 0.05] });
    }
    if (fein) {
      for (let i = 0; i < 9; i++) straehne(c, S, [-34 + i * 6, 38 + (i % 3) * 9], [-44 + i * 7.2, 24 + (i % 2) * 5], sch, ton.dunkel, 0.5, [0.05, 0.4], 6);
      for (let i = 0; i < 5; i++) straehne(c, S, [-58 + i * 9, 30 + i * 6], [-30 + i * 9, 50 + i * 3], sch * 0.9, ton.hell, 0.45, [0.1, 0.1], 4);
      // Seitenhaar mit Querstrichen
      for (let i = 0; i < 7; i++) {
        const w = (188 + i * 13) * GR;
        pinsel(c, [[Math.cos(w) * 0.965, Math.sin(w) * 0.965], [Math.cos(w + 0.02) * 0.885, Math.sin(w + 0.02) * 0.885]], sch * 1.1, ton.dunkel, { a: 0.6, spitz: [0.8, 0.2] });
      }
    }
  } else if (F.art === 'topf') {
    const st = fein ? [[-70, 0], [-56, 0], [-42, 6], [-36, 2], [-28, 5], [-24, 0], [-14, 4], [6, 2], [18, 8], [24, 3], [28, 0], [38, 4], [44, 0], [48, 2], [58, 3], [72, 0]] : [[-50, 0], [-24, 3], [6, 0], [34, 3], [54, 0]];
    for (const [l, o] of st) straehne(c, S, [l * 0.42 + 6, 70 - Math.abs(l) * 0.12], [l + o * 0.3, glattwert(F.hl, l) + 5 + o * 1.6], sch * (o > 3 ? 1.5 : 1.15), ton.strich, 0.95, [0.35, 0.05], l > 0 ? 3 : -3);
  } else if (F.art === 'glatt') {
    // Scheitelglanz und nach hinten gekaemmte feine Linien
    if (S.px > 12) straehne(c, S, [-26, 31], [-20, 60], 0.042, gl, 0.92, [0.35, 0.1], -5);
    if (fein) {
      for (let i = 0; i < 9; i++) straehne(c, S, [-18 + i * 2.2, 57 - i * 3.0], [44 + i * 2, 50 - i * 3.2], sch * 0.85, i % 3 ? ton.hell : ton.dunkel, i % 3 ? 0.55 : 0.9, [0.1, 0.1], 0);
      straehne(c, S, [6, 55], [30, 53], 0.022, gl, 0.8, [0.1, 0.1]);
      for (let i = 0; i < 5; i++) straehne(c, S, [-32 - i * 5, 40 + i * 4], [-74, 14 + i * 5], sch * 0.8, ton.hell, 0.3, [0.1, 0.1], 0);
    }
    bogenstrich(c, 0.87, -42, 6, 0.035, gl, 0.85, [0.1, 0.4]);
    bogenstrich(c, 0.955, -28, 8, 0.05, mhex(ton.hell, '#c9ccda', 0.6), 0.8, [0.1, 0.6]);
  } else if (F.art === 'seite' || F.art === 'welle') {
    const n = fein ? 13 : 5;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), l = mi(-30, 78, u);
      straehne(c, S, [mi(-34, -10, u), mi(36, 66, u) + (F.art === 'welle' ? 6 : 0)], [l, glattwert(F.hl, l) + 4 + (i % 3) * 4], sch * (i % 3 ? 1 : 1.5), ton.strich, 0.8, [0.1, 0.1], F.art === 'welle' ? 8 : 5);
    }
    for (let i = 0; i < (fein ? 5 : 2); i++) straehne(c, S, [-40 - i * 2, 34 - i * 2], [-76, 10 - i * 4], sch, ton.strich, 0.7, [0.1, 0.1], -4);
    if (S.px > 14) straehne(c, S, [-26, 42], [18, 40], 0.03, gl, 0.6, [0.1, 0.1], 0);
  } else if (F.art === 'locken') {
    if (fein)
      for (let i = 0; i < 26; i++) {
        const p = S.k.lb(-88 + zuf(i, 1) * 176, 30 + zuf(i, 2) * 46), r = 0.035 + 0.03 * zuf(i, 5);
        if (p[2] < 0.15) continue;
        c.beginPath();
        c.arc(p[0], p[1], r, zuf(i, 4) * 6, zuf(i, 4) * 6 + 4.2);
        c.lineWidth = sch * 0.9;
        c.lineCap = 'round';
        c.strokeStyle = farbe(i % 3 ? ton.hell : ton.dunkel, i % 3 ? 0.6 : 0.9);
        c.stroke();
      }
  } else if (F.art === 'zottel') {
    const n = fein ? 34 : 9;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), l = mi(-84, 84, u) + 3 * (zuf(i, 1) - 0.5);
      straehne(c, S, [l * 0.35 - 4, 70 - 14 * zuf(i, 2)], [l, glattwert(F.hl, l) + 1 + 8 * zuf(i, 3)], sch * (0.8 + zuf(i, 4)), i % 4 === 1 ? ton.hell : ton.strich, i % 4 === 1 ? 0.55 : 0.75, [0.05, 0.25], 3);
    }
    if (S.px > 30) for (const l of [-52, 40, 66]) straehne(c, S, [l, 34], [l + 5, 24], 0.022, gl, 0.8);
  } else if (F.art === 'glattzurueck') {
    const n = fein ? 15 : 7;
    for (let i = 0; i < n; i++) {
      const l = mi(-86, 86, i / (n - 1));
      straehne(c, S, [l * 0.4, 72], [l, glattwert(F.hl, l) + 2], sch * (i % 2 ? 1 : 1.4), ton.strich, 0.7, [0.1, 0.1], 0);
    }
  } else if (F.art === 'stoppel') {
    if (fein)
      for (let i = 0; i < 40; i++) {
        const l = -90 + zuf(i, 1) * 180, b = glattwert(F.hl, l) + 3 + zuf(i, 2) * (62 - glattwert(F.hl, l));
        straehne(c, S, [l, b + 5], [l + 2, b], sch * 0.9, i % 3 ? ton.strich : ton.hell, 0.55, [0.3, 0.1]);
      }
  } else if (F.art === 'kranz') {
    for (let i = 0; i < (fein ? 22 : 8); i++) {
      const s = i % 2 ? 1 : -1, l = s * mi(80, 178, zuf(i, 1)), b = mi(-22, 6, zuf(i, 2));
      straehne(c, S, [l, b + 14], [l + s * 4, b - 6], sch, ton.strich, 0.7);
    }
  }
  if (S.schlaefe)
    for (const s of [-1, 1])
      for (let i = 0; i < 7; i++) straehne(c, S, [s * (62 + i * 4), 22 - i * 2], [s * (72 + i * 4), -4 - i * 2], 0.035, S.schlaefe, 0.9, [0.1, 0.2]);
  // Glanzbogen an der Lichtseite
  if (F.art !== 'kranz' && F.art !== 'locken') {
    const [a, b] = L < 0 ? [186, 262] : [-6, -82];
    if (F.art !== 'glatt' || L > 0) bogenstrich(c, 0.915, a, b, S.px > 60 ? 0.026 : 0.034, gl, F.art === 'glatt' ? 0.4 : 0.88, [0.2, 0.05]);
    if (S.px > 60) bogenstrich(c, 0.86, a + (L < 0 ? 4 : -4), a + (L < 0 ? 26 : -26), 0.013, gl, 0.5);
  } else if (F.art === 'locken') bogenstrich(c, 0.93, L < 0 ? 196 : -16, L < 0 ? 246 : -66, 0.03, gl, 0.35);
  if (S.nass) {
    c.fillStyle = farbe(ton.dunkel, 0.28 * S.nass);
    c.fillRect(-1.6, -1.6, 3.2, 3.2);
    for (let i = 0; i < 6; i++) straehne(c, S, [-58 + i * 22, 58], [-66 + i * 25, 34], 0.018, '#dfeaf6', 0.7 * S.nass, [0.1, 0.3], 3);
  }
  c.restore();
  // Ansatzlinie
  if (H.kante.length) {
    c.beginPath();
    H.kante.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    if (H.zu) c.closePath();
    c.lineWidth = Math.max(0.018, S.lw * 0.42);
    c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = farbe(ton.rand);
    c.stroke();
  }
}

// ---------- Augen, Brauen, Mund ----------
function gesicht(c, S, G) {
  const g = (x, y) => S.k.g(x, y), M = (P) => P.map(([x, y]) => g(x, y));
  const zug = S.zug, fl = (P, f = zug, ecke = 0.9) => form(c, M(P), farbe(f), ecke), st = (P, w, o) => pinsel(c, M(P.length > 8 ? P : fein(P)), w, zug, { spitz: [0.55, 0.55], ...o });
  const fein = (P) => {
    // nachtasten, damit die Kugelabbildung auch lange Striche biegt
    const Q = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let j = 0; j < 5; j++) {
        const u = j / 5, u2 = u * u, u3 = u2 * u;
        Q.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * u3)));
      }
    }
    Q.push(P[P.length - 1]);
    return Q;
  };
  const ell = (x, y, rx, ry, n = 18, a0 = 0, a1 = TAU) => Array.from({ length: n }, (_, i) => { const w = mi(a0, a1, i / n); return [x + Math.cos(w) * rx, y + Math.sin(w) * ry]; });
  const [bx, by] = G.blick, dx = bx * 0.05, dy = by * 0.045, w = S.strich;
  // Roetung
  if (G.roetung > 0) {
    const r = kl(G.roetung);
    for (const s of [-1, 1]) {
      const p = g(s * 0.52, 0.3);
      c.fillStyle = kreisverlauf(c, p[0], p[1], 0, 0.27, [[0, '#ff6a5e', 0.62 * r], [0.55, '#ff7a6a', 0.35 * r], [1, '#ff8a78', 0]]);
      c.fillRect(p[0] - 0.3, p[1] - 0.3, 0.6, 0.6);
    }
    if (r > 0.6) {
      const k = (r - 0.6) / 0.4;
      c.fillStyle = verlauf(c, 0, 0.9, 0, -0.7, [[0, '#ff5a4a', 0.75 * k], [1, '#ff7a5e', 0.3 * k]]);
      c.fillRect(-1.1, -1.1, 2.2, 2.2);
    }
  }
  if (S.milch) fl([[0.1, 0.62], [0.2, 0.6], [0.3, 0.64], [0.24, 0.7], [0.12, 0.7]], '#ffffff');
  // Augen
  const ay = 0.06 + dy, auge = 0.272;
  for (const s of [-1, 1]) {
    const x = s * auge + dx + S.vx, a = (s < 0 && G.augenL) || (s > 0 && G.augenR) || G.augen;
    if (S.ringe && !['zu', 'strahlend', 'gekniffen'].includes(a)) {
      pinsel(c, M(fein([[x - 0.12, ay + 0.2], [x, ay + 0.245], [x + 0.12, ay + 0.2]])), 0.03, '#8f83ad', { a: 0.8 });
      pinsel(c, M(fein([[x - 0.09, ay + 0.255], [x, ay + 0.29], [x + 0.09, ay + 0.255]])), 0.018, '#a99dc4', { a: 0.7 });
    }
    if (a === 'offen') fl(ell(x + dx * 0.3, ay, 0.082, 0.108));
    else if (a === 'halb' || a === 'muede' || a === 'wuetend') {
      const n = a === 'wuetend' ? 0.045 : 0, y = ay - 0.03, rx = a === 'muede' ? 0.088 : 0.093;
      st([[x - 0.17, y], [x, y], [x + 0.17, y]].map(([X, Y]) => [X, Y - ((X - x) / 0.17) * s * n]), w * 0.98, { spitz: [0.8, 0.8] });
      if (a === 'muede') fl(ell(x + dx, y + 0.12, 0.085, 0.082));
      else {
        const X = x + 0.01 + dx * 1.2, h = 0.185;
        fl([[X - rx, y], [X - rx * 0.98, y + h * 0.45], [X - rx * 0.62, y + h * 0.88], [X, y + h], [X + rx * 0.62, y + h * 0.88], [X + rx * 0.98, y + h * 0.45], [X + rx, y]], zug, 1.2);
      }
    } else if (a === 'zu') st([[x - 0.17, ay + 0.03], [x, ay + 0.045], [x + 0.17, ay + 0.03]], w * 1.05, { spitz: [0.8, 0.8] });
    else if (a === 'strahlend') st([[x - 0.15, ay + 0.07], [x - 0.08, ay - 0.035], [x, ay - 0.07], [x + 0.08, ay - 0.035], [x + 0.15, ay + 0.07]], w * 1.05, { spitz: [0.7, 0.7] });
    else if (a === 'gekniffen') {
      // Spitze zeigt zur Nase
      const i = x - s * 0.135, u = x + s * 0.135;
      st([[u, ay - 0.1], [x, ay - 0.045], [i, ay + 0.008]], w, { spitz: [0.8, 0.9] });
      st([[u, ay + 0.108], [x, ay + 0.058], [i, ay + 0.004]], w, { spitz: [0.8, 0.9] });
    } else if (a === 'tot') {
      for (const d of [-1, 1]) st([[x - 0.11, ay - 0.1 * d], [x, ay], [x + 0.11, ay + 0.1 * d]], w, { spitz: [0.8, 0.8] });
    } else if (a === 'weit' || a === 'flach') {
      const rx = a === 'flach' ? 0.225 : 0.205, ry = a === 'flach' ? 0.093 : 0.2, X = x + s * (a === 'flach' ? 0.012 : -0.015);
      const P = M(ell(X, ay, rx, ry, 30));
      form(c, P, farbe('#fffdfb'));
      c.beginPath();
      kurve(c, P);
      c.lineWidth = w * (a === 'flach' ? 0.95 : 0.82);
      c.strokeStyle = farbe(zug);
      c.stroke();
      fl(ell(X + bx * rx * 0.55, ay + by * ry * 0.5, S.pupille * 0.05, S.pupille * 0.05));
    } else if (a === 'gross') {
      fl(ell(x, ay, 0.135, 0.175));
      fl(ell(x - 0.04, ay - 0.07, 0.048, 0.055), '#ffffff');
      fl(ell(x + 0.045, ay + 0.07, 0.026, 0.03), '#e8ecff');
    } else if (a === 'dollar') {
      const p = g(x, ay);
      text(c, '$', p[0], p[1], 0.34, '#1f8a3c');
    }
    if (S.wimpern && a !== 'gekniffen' && a !== 'tot')
      for (let i = 0; i < 2; i++) {
        const X = x + s * 0.13, Y = ay - (a === 'halb' || a === 'muede' || a === 'wuetend' ? 0.03 : a === 'zu' ? -0.03 : 0.06);
        st([[X, Y], [X + s * (0.075 - i * 0.02), Y - 0.045 - i * 0.04]], w * 0.55, { spitz: [0.9, 0.2] });
      }
  }
  // Brauen: [Hoehe, Neigung (innen tiefer = +), Bogen, Dicke]
  const B = { normal: [-0.21, 0.0, 0.035, 0.066], hoch: [-0.31, -0.01, 0.055, 0.062], wuetend: [-0.215, 0.07, 0.012, 0.08], traurig: [-0.24, -0.05, 0.025, 0.068], skeptisch: [[-0.175, 0.02, 0.022, 0.07], [-0.32, -0.02, 0.045, 0.072]], skeptischl: [[-0.32, -0.02, 0.045, 0.072], [-0.175, 0.02, 0.022, 0.07]], frech: [[-0.205, -0.015, 0.045, 0.055], [-0.33, 0.045, 0.02, 0.06]], streng: [-0.165, 0.02, 0.008, 0.068], keine: null }[G.brauen];
  if (B)
    for (const s of [-1, 1]) {
      const [h, n, b, d] = Array.isArray(B[0]) ? B[s < 0 ? 0 : 1] : B, x = s * auge + dx * 0.7 + S.vx, y = h + dy * 0.7 + 0.03 - (S.brauen || 0);
      const neig = (X) => (-(X - x) / 0.15) * n * s;
      pinsel(c, M(fein([[x - 0.15, y + 0.022], [x - 0.05, y - b], [x + 0.06, y - b * 0.85], [x + 0.155, y + 0.022]].map(([X, Y]) => [X, Y + neig(X)]))), d * S.dick, S.braue || zug, { spitz: [0.35, 0.3], bauch: 0.45 });
    }
  if (S.nase) {
    st([[-0.2, 0.33], [-0.135, 0.275], [-0.045, 0.275]].map(([X, Y]) => [X * 0.8 + dx, Y + dy]), w * 1.0, { spitz: [0.65, 0.65] });
    st([[0.045, 0.275], [0.13, 0.275], [0.2, 0.335]].map(([X, Y]) => [X * 0.8 + dx, Y + dy]), w * 1.0, { spitz: [0.65, 0.65] });
  }
  // Mund
  const my = 0.47 + dy, mx = dx * 0.8 + S.vx * 0.8;
  const innen = '#3a1420', offen = ({ b, u, d, zahn = 0, zunge = 0, sch = 0, kontur = 1, lippe = 0, eck = 0, y = my }) => {
    const O = [], U = [];
    for (let i = 0; i <= 10; i++) {
      const q = i / 10, X = mi(-b, b, q), e = Math.sin(Math.PI * q);
      O.push([mx + X, y - u * e + eck * (2 * q - 1) ** 2 + sch * (q - 0.5) * 2 - (lippe ? lippe * (Math.abs(Math.sin(TAU * q)) - 0.3) * e : 0)]);
      U.push([mx + X * (1 - 0.06 * e), y + eck * (2 * q - 1) ** 2 + d * Math.pow(e, 0.62) + sch * (q - 0.5) * 2]);
    }
    const P = M([...O, ...U.reverse().slice(1, -1)]);
    c.save();
    c.beginPath();
    kurve(c, P, 1.1);
    c.lineWidth = w * kontur * (S.lippen ? 1.7 : 1.15);
    c.lineJoin = 'round';
    c.strokeStyle = farbe(S.lippen || zug);
    c.stroke();
    c.fillStyle = farbe(innen);
    c.fill();
    c.clip();
    if (zunge) {
      const p = g(mx + 0.03, y + d * 1.02);
      kreis(c, p[0], p[1], b * 0.62, '#d9667c', d * 0.5 * zunge);
      kreis(c, p[0], p[1] - d * 0.12, b * 0.42, farbe('#f09aa8', 0.7), d * 0.16 * zunge);
    }
    if (zahn) {
      const Q = [];
      for (let i = 0; i <= 10; i++) { const q = i / 10, X = mi(-b, b, q); Q.push([mx + X, y - u * Math.sin(Math.PI * q) + eck * (2 * q - 1) ** 2 + sch * (q - 0.5) * 2 - 0.03]); }
      const R = [...Q].reverse().map(([X, Y]) => [X, Y + 0.03 + zahn]);
      vieleck(c, M([...Q, ...R]));
      c.fillStyle = farbe('#fffdf8');
      c.fill();
    }
    c.restore();
  };
  const s = G.sprechen;
  let mund = G.mund;
  if (s > 0.05) {
    // die Laune bleibt beim Sprechen lesbar: Mundwinkel hoch, gerade oder herunter, Schrei bleibt Schrei
    const breit = mund === 'grinsen' || mund === 'zaehne', zahn = s > 0.12 ? 0.035 + 0.035 * s : 0;
    if (mund === 'schrei' || mund === 'staunen') offen({ b: 0.2 + 0.03 * s, u: 0.05 + 0.02 * s, d: 0.08 + 0.24 * s, zahn, zunge: 0.5 + 0.5 * s, lippe: mund === 'schrei' ? 0.05 : 0, sch: mund === 'schrei' ? -0.03 : 0, y: my - 0.02 });
    else if (mund === 'traurig' || mund === 'wellig') offen({ b: 0.17, u: 0.05 + 0.03 * s, d: 0.02 + 0.2 * s, eck: 0.075, zahn, zunge: s > 0.4 ? s : 0, sch: 0.015 });
    else offen({ b: mi(0.17, breit ? 0.27 : 0.155, s), u: 0.03 + 0.03 * s, d: 0.035 + 0.27 * s, zahn, zunge: s > 0.3 ? s : 0, eck: mund === 'grinsen' || mund === 'laecheln' ? -0.035 : mund === 'zaehne' ? 0.03 : 0, sch: breit ? -0.02 : mund === 'schief' ? -0.03 : 0 });
    mund = '';
  } else if (mund === 'reden') mund = 'offen';
  if (mund === 'zu') st([[mx - 0.11, my + 0.005], [mx, my - 0.008], [mx + 0.11, my + 0.008]], w * 1.05, { spitz: [0.6, 0.6] });
  // Pointe des Dekans: gerader Mund, rechter Winkel zuckt hoch (G.winkel 0..1), Backenfalte
  else if (mund === 'winkel') { const q = G.winkel ?? 1; st([[mx - 0.15, my + 0.012 + 0.012 * q], [mx - 0.03, my + 0.004 + 0.034 * q], [mx + 0.09, my + 0.004 + 0.008 * q], [mx + mi(0.15, 0.23, q), my + 0.006 - 0.125 * q]], w * 1.15, { spitz: [0.5, 0.55] }); if (q > 0.35) st([[mx + 0.19, my - 0.155 * q], [mx + 0.255, my - 0.12 * q], [mx + 0.275, my - 0.05 * q]], w * 0.8 * q, { spitz: [0.4, 0.4] }); }
  else if (mund === 'klein') fl(ell(mx, my, 0.1, 0.04, 14).map(([X, Y]) => [X, Y > my ? my + (Y - my) * 0.6 : Y]));
  else if (mund === 'laecheln') {
    const P = [[mx - 0.17, my - 0.045], [mx - 0.05, my + 0.012], [mx + 0.08, my + 0.012], [mx + 0.17, my - 0.028], [mx + 0.1, my + 0.055], [mx, my + 0.078], [mx - 0.1, my + 0.045]];
    fl(P, zug, 1.0);
  } else if (mund === 'schief') {
    st([[mx - 0.14, my + 0.0], [mx - 0.03, my + 0.055], [mx + 0.09, my + 0.035], [mx + 0.2, my - 0.065]], w * 1.05, { spitz: [0.45, 0.5] });
    st([[mx + 0.17, my - 0.095], [mx + 0.225, my - 0.05]], w * 0.7);
  } else if (mund === 'traurig') st([[mx - 0.25, my + 0.115], [mx - 0.15, my + 0.09], [mx - 0.04, my - 0.005], [mx + 0.07, my + 0.005], [mx + 0.16, my + 0.1], [mx + 0.25, my + 0.165]], w * 1.02, { spitz: [0.7, 0.7] });
  else if (mund === 'wellig') st([-3, -2, -1, 0, 1, 2, 3].map((i) => [mx + i * 0.07, my + (i % 2 ? 0.028 : -0.028)]), w * 0.95, { spitz: [0.7, 0.7] });
  else if (mund === 'o') offen({ b: 0.085, u: 0.06, d: 0.1, y: my + 0.01 });
  else if (mund === 'offen') offen({ b: 0.19, u: 0.035, d: 0.1, sch: 0.012 });
  else if (mund === 'staunen') offen({ b: 0.14, u: 0.08, d: 0.24, zunge: 0.8, y: my + 0.02 });
  else if (mund === 'schrei') {
    offen({ b: 0.24, u: 0.06, d: 0.31, zunge: 1, lippe: 0.075, sch: -0.045, y: my - 0.02 });
    // helle Lippenkante
    const L = [];
    for (let i = 1; i < 12; i++) { const q = i / 12, e = Math.sin(Math.PI * q); L.push([mx + mi(-0.2, 0.2, q), my + 0.012 - 0.05 * e - 0.07 * (Math.abs(Math.sin(TAU * q)) - 0.3) * e - 0.045 * (q - 0.5) * 2]); }
    pinsel(c, M(L), 0.026, '#fff6f0', { spitz: [0.2, 0.2] });
  } else if (mund === 'grinsen') {
    const b = 0.33, y = my - 0.07, O = [], U = [];
    for (let i = 0; i <= 12; i++) { const q = i / 12, e = Math.sin(Math.PI * q); O.push([mx + mi(-b, b, q), y + 0.07 * e]); U.push([mx + mi(-b, b, q) * 0.97, y + 0.215 * Math.pow(e, 0.72)]); }
    const P = M([...O, ...U.reverse().slice(1, -1)]);
    c.beginPath();
    kurve(c, P, 1.2);
    c.lineWidth = w * 1.5;
    c.lineJoin = 'round';
    c.strokeStyle = farbe(S.lippen || zug);
    c.stroke();
    c.fillStyle = farbe('#fffdf8');
    c.fill();
    c.save();
    c.clip();
    for (let i = 1; i < 7; i++) { const X = mx + mi(-b, b, i / 7) * 0.93; linie(c, M([[X, y - 0.02], [X * 0.99 + 0.0, y + 0.15]]), w * 0.36, zug); }
    // dunkler Spalt unten
    linie(c, M(U.map(([X, Y]) => [X, Y - 0.012])), w * 0.9, zug);
    c.restore();
    for (const q of [-1, 1]) st([[mx + q * (b + 0.035), y - 0.05], [mx + q * (b + 0.02), y + 0.005], [mx + q * (b - 0.02), y + 0.03]], w * 0.95, { spitz: [0.4, 0.4] });
  } else if (mund === 'zaehne') {
    const b = 0.21, y0 = my - 0.075, y1 = my + 0.085;
    const P = M([[mx - b, y0 + 0.02], [mx - b * 0.5, y0], [mx + b * 0.5, y0], [mx + b, y0 + 0.02], [mx + b * 1.04, my], [mx + b * 0.9, y1 - 0.015], [mx + b * 0.4, y1], [mx - b * 0.4, y1], [mx - b * 0.9, y1 - 0.015], [mx - b * 1.04, my]]);
    c.beginPath();
    kurve(c, P, 1.4);
    c.lineWidth = w * 1.5;
    c.strokeStyle = farbe(zug);
    c.stroke();
    c.fillStyle = farbe('#fffdf8');
    c.fill();
    linie(c, M([[mx - b, my], [mx, my + 0.004], [mx + b, my]]), w * 0.42, zug);
    for (let i = 1; i < 6; i++) { const X = mx + mi(-b, b, i / 6); linie(c, M([[X, y0], [X, y1]]), w * 0.36, zug); }
  }
  // Baerte
  const bart = G.bart === undefined ? S.bart : G.bart;
  if (bart) {
    const f = S.bartfarbe, v = G.bartrutsch || 0;
    c.save();
    if (v) { const p = g(mx, 0.36); c.translate(p[0], p[1]); c.rotate(0.55 * v); c.translate(-p[0] + 0.02 * v, -p[1] + 0.07 * v); }
    if (bart === 'klebe') {
      const P = [[-0.27, 0.36], [-0.2, 0.3], [-0.08, 0.275], [0, 0.31], [0.08, 0.275], [0.2, 0.3], [0.27, 0.36], [0.34, 0.33], [0.29, 0.43], [0.15, 0.415], [0.04, 0.375], [0, 0.385], [-0.04, 0.375], [-0.15, 0.415], [-0.29, 0.43], [-0.34, 0.33]];
      flaeche(c, M(P.map(([x, y]) => [x + mx, y + dy])), f, 0.022, { ecke: 1.0 });
    } else if (bart === 'schnauzer') {
      const P = [[-0.3, 0.44], [-0.24, 0.33], [-0.1, 0.275], [0, 0.3], [0.1, 0.275], [0.24, 0.33], [0.3, 0.44], [0.16, 0.45], [0.05, 0.42], [0, 0.435], [-0.05, 0.42], [-0.16, 0.45]];
      flaeche(c, M(P.map(([x, y]) => [x + mx, y + dy])), f, 0.022, { ecke: 1.0 });
      for (let i = -3; i <= 3; i++) if (S.px > 40) linie(c, M([[mx + i * 0.06, 0.33 + dy], [mx + i * 0.075, 0.41 + dy]]), 0.012, dunkler(f, 0.5), 0.6);
    } else if (bart === 'voll') {
      const P = [[-0.93, 0.05], [-0.66, 0.25], [-0.4, 0.34], [-0.16, 0.3], [0, 0.34], [0.16, 0.3], [0.4, 0.34], [0.66, 0.25], [0.93, 0.05], [0.9, 0.55], [0.6, 1.0], [0.3, 1.22], [0.05, 1.5], [-0.22, 1.25], [-0.6, 1.0], [-0.9, 0.55]];
      flaeche(c, P.map(([x, y]) => (x * x + y * y < 0.9 ? g(x, y) : [x + Math.sin(S.gier) * 0.1, y])), f, S.lw * 0.7, { ecke: 1.2 });
      for (let i = -4; i <= 4; i++) linie(c, [[i * 0.16, 0.62 + 0.03 * (i % 2)], [i * 0.13, 0.86], [i * 0.1, 1.02]], 0.016, dunkler(f, 0.35), 0.6);
      offen({ b: 0.13, u: 0.01, d: 0.05 + 0.15 * G.sprechen, y: 0.5 });
    } else if (bart === 'stoppel') for (let i = 0; i < 60; i++) { const w2 = mi(0.1, 0.9, zuf(i, 1)) * Math.PI, r = mi(0.55, 0.95, zuf(i, 2)); const p = g(Math.cos(w2) * r, Math.sin(w2) * r); kreis(c, p[0], p[1], 0.008, farbe(f, 0.55)); }
    c.restore();
  }
}

// ---------- Brillen ----------
function brille(c, S, B, sitz) {
  const g = S.k.g, sonne = B.art === 'sonne' || B.art === 'pilot', gold = B.farbe || (sonne ? '#e9bb2f' : '#2a1c22');
  const y0 = { auf: 0.04, nase: 0.2, hoch: -0.49, stirn: -0.49 }[sitz] ?? 0.04, kipp = sitz === 'nase' ? 0.04 : 0;
  // hochgeschoben oben flach (Halbglas), vor den Augen hoehere Glaeser
  const hoehe = B.art === 'rund' ? 0 : sitz === 'hoch' ? 0.17 : B.art === 'halb' ? 0.16 : 0.27, br = sitz === 'hoch' ? 0.42 : 0.47;
  const glas = (s) => {
    if (B.art === 'rund') return Array.from({ length: 24 }, (_, i) => { const w = (i / 24) * TAU; return g(s * 0.275 + Math.cos(w) * 0.205, y0 + 0.02 + Math.sin(w) * 0.2); });
    const e = B.art === 'eckig';
    const P = e
      ? [[0.085, -0.13], [0.27, -0.14], [0.46, -0.13], [0.465, 0.02], [0.43, 0.13], [0.27, 0.15], [0.11, 0.13], [0.08, 0.02]]
      : [[0.07, -0.02], [0.16, -0.045], [0.3, -0.05], [br, -0.03], [br + 0.005, 0.25 * hoehe], [br - 0.05, 0.68 * hoehe], [0.3, hoehe * 0.92], [0.19, hoehe * 0.86], [0.1, 0.5 * hoehe]];
    return P.map(([x, y]) => g(s * x, y0 + y - (e ? 0 : sitz === 'hoch' ? 0 : 0.07) + kipp * Math.abs(x)));
  };
  const rahmen = B.art === 'rund' ? 0.036 : sonne ? 0.034 : 0.042, w = S.lw;
  const zieh = (P, zu, d, f) => {
    c.beginPath();
    kurve(c, P, zu ? 1.0 : 0.9, zu);
    c.lineWidth = d;
    c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = farbe(f);
    c.stroke();
  };
  const sicht = Math.cos(S.gier) > -0.2;
  if (!sicht) return;
  const steg = (d, f) => {
    zieh([g(-0.085, y0 - 0.0 + (B.art === 'rund' ? 0 : -0.02)), g(0, y0 - 0.035), g(0.085, y0 + (B.art === 'rund' ? 0 : -0.02))], false, d, f);
    if (B.art === 'pilot' || (sonne && sitz === 'hoch')) zieh([g(-0.09, y0 + 0.055), g(0, y0 + 0.03), g(0.09, y0 + 0.055)], false, d, f);
    for (const s of [-1, 1]) {
      const a = g(s * (B.art === 'rund' ? 0.48 : br), y0 + (B.art === 'rund' ? 0 : -0.02)), b = S.k.lb(s * 82, sitz === 'hoch' ? 30 : 4);
      if (b[2] > 0 || a[2] > 0.1) if (Math.abs(S.gier) > 0.25 && s * S.gier < 0) zieh([a, b], false, d, f);
    }
  };
  if (sonne) steg(rahmen + w * 0.85, TUSCHE);
  for (const s of [-1, 1]) {
    const P = glas(s);
    if (P.filter((p) => p[2] > 0).length < P.length * 0.6) continue;
    if (sonne) zieh(P, true, rahmen + w * 0.95, TUSCHE);
    c.save();
    c.beginPath();
    kurve(c, P, 1.0);
    if (sonne) {
      const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys);
      c.fillStyle = verlauf(c, 0, Y0, 0, Y1, [[0, B.glas || '#2c3f39'], [1, mhex(B.glas || '#2c3f39', '#7f958a', 0.35)]]);
      c.fill();
      c.clip();
      c.beginPath();
      const b = x1 - x0;
      for (const [a, d] of [[0.3, 0.2], [0.58, 0.07]]) {
        c.moveTo(x0 + b * (a + 0.24), Y0 - 0.02);
        c.lineTo(x0 + b * (a + 0.24 + d), Y0 - 0.02);
        c.lineTo(x0 + b * (a + d - 0.12), Y1 + 0.02);
        c.lineTo(x0 + b * (a - 0.12), Y1 + 0.02);
        c.closePath();
      }
      c.fillStyle = farbe('#cfdcd6', 0.75);
      c.fill();
    } else {
      c.fillStyle = farbe('#dfeaf8', 0.16);
      c.fill();
    }
    c.restore();
    zieh(P, true, rahmen, gold);
  }
  steg(rahmen, gold);
}

// ---------- Huete ----------
export function hut(c, S, art, o = {}) {
  if (!art) return;
  const L = S.licht.seite || -1, sx = Math.sin(S.gier) * 0.07, w = S.lw, hinten = Math.cos(S.gier) < -0.1;
  c.save();
  const [vx, vy, vd] = o.versatz || [0, 0, 0];
  c.translate(vx + sx * 0.6, vy);
  c.rotate(vd + (o.schief ?? 0));
  if (typeof art === 'function') {
    art(c, S);
    c.restore();
    return;
  }
  const f = o.farbe || { polizei: '#9a7f55', feuerwehr: '#d8262c', kappe: '#2f5fae', bauhelm: '#f6b91b', stroh: '#e6c472', rennhelm: '#8a5a34', haartuch: '#c94f63', zipfel: '#e02a2a', briefkasten: '#cfd5de', zylinder: '#2b2730', schwester: '#f6fbff' }[art];
  const quer = (h, a = 0.45) => verlauf(c, L * 0.95, 0, -L * 0.95, 0, [[0, heller(h, 0.18)], [0.35, h], [1, dunkler(h, a)]]);
  if (art === 'polizei') {
    const y = -0.8, rx = 1.5, ry = 0.2;
    // Krempe von leicht unten: aussen dunkel, innen die Oeffnung
    c.save();
    c.translate(0, y);
    kreis(c, 0, 0.02, rx, mhex(f, '#3a2418', 0.35), ry, w * 0.95);
    kreis(c, 0, 0.035, rx * 0.93, quer(mhex(f, '#6a4a30', 0.25)), ry * 0.72);
    kreis(c, 0, 0.085, 0.86, quer(mhex(f, '#fff0d0', 0.12), 0.35), ry * 0.6, w * 0.3);
    // Krone
    const K = [[-0.8, -0.03], [-0.79, -0.32], [-0.68, -0.64], [-0.42, -0.89], [0, -0.98], [0.42, -0.89], [0.68, -0.64], [0.79, -0.32], [0.8, -0.03], [0.4, 0.045], [0, 0.06], [-0.4, 0.045]];
    flaeche(c, K, quer(f, 0.5), w * 0.95, { ecke: 1.2 });
    c.save();
    c.beginPath();
    kurve(c, K, 1.2);
    c.clip();
    pinsel(c, [[0.02 + sx, -0.93], [-0.08 + sx, -0.75], [-0.12 + sx, -0.6]], 0.045, dunkler(f, 0.45), { a: 0.8, spitz: [0.3, 0.1] });
    c.save(); c.translate(0.42 + sx * 2, -0.62); c.rotate(-0.25); kreis(c, 0, 0, 0.075, farbe(dunkler(f, 0.35), 0.5), 0.17); c.restore();
    pinsel(c, [[L * 0.62, -0.55], [L * 0.69, -0.35], [L * 0.7, -0.16]], 0.035, '#fff0cf', { a: 0.55 });
    if (S.rand) pinsel(c, [[-L * 0.5, -0.8], [-L * 0.68, -0.5], [-L * 0.74, -0.15]], 0.04, S.rand, { a: 0.9 });
    c.restore();
    // Band laeuft auf der Krempe entlang
    pinsel(c, [[-1.42, -0.02], [-0.8, 0.0], [0, 0.055], [0.8, 0.0], [1.42, -0.02]], 0.085, '#3a2419', { spitz: [0.1, 0.1], bauch: 0.4 });
    if (!hinten) for (const x of [0.16, 0.27]) kreis(c, x + sx * 5, 0.045, 0.042, '#f2c53c', 0.042, 0.014, '#6a4312');
    c.restore();
  } else if (art === 'kappe' || art === 'bauhelm') {
    const hart = art === 'bauhelm', d = Math.sin(S.gier), y = -0.36;
    const K = [[-1.02, y + 0.06], [-1.03, -0.62], [-0.8, -0.98], [-0.4, -1.17], [0, -1.22 - (hart ? 0.05 : 0)], [0.4, -1.17], [0.8, -0.98], [1.03, -0.62], [1.02, y + 0.06], [0.5, y - 0.03], [0, y - 0.05], [-0.5, y - 0.03]];
    flaeche(c, K, quer(f), w, { ecke: 1.2 });
    c.save();
    c.beginPath();
    kurve(c, K, 1.2);
    c.clip();
    if (hart) for (const x of [-0.2, 0, 0.2]) pinsel(c, [[x + d * 0.3, -1.25], [x * 1.3 + d * 0.5, -0.9], [x * 1.4 + d * 0.55, -0.45]], x ? 0.03 : 0.07, x ? dunkler(f, 0.4) : heller(f, 0.35), { a: 0.75, spitz: [0.5, 0.5] });
    else {
      for (const x of [-0.55, 0.0, 0.55]) pinsel(c, [[0, -1.24], [x * 0.9 + d * 0.4, -0.9], [x * 1.25 + d * 0.55, -0.4]], 0.018, dunkler(f, 0.5), { a: 0.7 });
      kreis(c, 0, -1.2, 0.07, dunkler(f, 0.3), 0.04, w * 0.4);
    }
    pinsel(c, [[L * 0.55, -1.02], [L * 0.82, -0.8], [L * 0.92, -0.55]], 0.05, '#ffffff', { a: 0.6 });
    c.restore();
    if (o.text && !hinten) text(c, o.text, d * 0.55, -0.74, 0.2, o.textfarbe || '#ffffff', { breit: 1.15 });
    // Schirm
    if (!hinten) {
      const V = [[-0.78 + d * 0.62, y - 0.06], [-0.86 + d * 0.86, y + 0.08], [-0.45 + d * 1.05, y + 0.19], [d * 1.12, y + 0.22], [0.45 + d * 1.05, y + 0.19], [0.86 + d * 0.86, y + 0.08], [0.78 + d * 0.62, y - 0.06], [d * 0.6, y - 0.02]];
      flaeche(c, V, quer(dunkler(f, hart ? 0.12 : 0.28), 0.4), w * 0.85, { ecke: 1.2 });
      pinsel(c, [[-0.6 + d * 0.85, y + 0.05], [d, y + 0.12], [0.6 + d * 0.85, y + 0.05]], 0.03, heller(f, 0.35), { a: 0.6 });
    }
  } else if (art === 'feuerwehr') {
    const d = Math.sin(S.gier), y = -0.4;
    // hinten langer Nackenschirm, vorn schmale Krempe
    flaeche(c, [[-1.22 - d * 0.22, y + 0.2], [-1.12, y - 0.1], [-0.6, y - 0.24], [0.6, y - 0.24], [1.12, y - 0.1], [1.22 - d * 0.22, y + 0.2], [0.62, y + 0.1], [0, y + 0.07], [-0.62, y + 0.1]], quer(dunkler(f, 0.22)), w, { ecke: 1.1 });
    const K = [[-0.95, y - 0.08], [-0.93, -0.8], [-0.66, -1.16], [0, -1.32], [0.66, -1.16], [0.93, -0.8], [0.95, y - 0.08], [0, y - 0.01]];
    flaeche(c, K, quer(f), w, { ecke: 1.1 });
    c.save();
    c.beginPath();
    kurve(c, K, 1.1);
    c.clip();
    for (const x of [-0.62, -0.3, 0.3, 0.62]) pinsel(c, [[x * 0.25, -1.32], [x * 0.95 + d * 0.2, -1.0], [x * 1.25 + d * 0.3, y - 0.05]], 0.035, dunkler(f, 0.45), { a: 0.7, spitz: [0.4, 0.4] });
    linie(c, [[-1, y - 0.2], [0, y - 0.13], [1, y - 0.2]], 0.075, '#f4c22e');
    pinsel(c, [[L * 0.5, -1.1], [L * 0.78, -0.85], [L * 0.86, -0.62]], 0.055, '#ffffff', { a: 0.65 });
    c.restore();
    if (!hinten) {
      const x = d * 0.72;
      flaeche(c, [[x - 0.2, -1.13], [x, -1.24], [x + 0.2, -1.13], [x + 0.22, -0.78], [x, -0.58], [x - 0.22, -0.78]], '#f6d14a', w * 0.6, { ecke: 0.6 });
      text(c, o.text || '9', x, -0.9, 0.26, '#a3161c');
    }
  } else if (art === 'rennhelm') {
    // alte Lederhaube mit Ohrenklappen und Schutzbrille
    const F = S.k, hl = [[-180, -46], [-130, -44], [-100, -40], [-80, -30], [-64, 0], [-50, 20], [-30, 30], [0, 33], [30, 30], [50, 20], [64, 0], [80, -30], [100, -40], [130, -44]];
    const H = haarflaeche({ hl, vol: 0.035, zack: 0, art: 'leder' }, 0, S);
    if (H) {
      weg(c, H.P);
      c.lineWidth = w * 1.7;
      c.lineJoin = 'round';
      c.strokeStyle = farbe(TUSCHE);
      c.stroke();
      c.fillStyle = quer(f, 0.55);
      c.fill();
      c.save();
      c.clip();
      for (const l of [-34, 0, 34]) straehne(c, S, [l * 0.6, 86], [l * 1.25, 30], 0.02, dunkler(f, 0.55), 0.9, [0.6, 0.6]);
      for (const s of [-1, 1]) { const p = F.lb(s * 84, -12); if (p[2] > 0.05) kreis(c, p[0], p[1], 0.1, dunkler(f, 0.35), 0.12, 0.02); }
      bogenstrich(c, 0.93, L < 0 ? 190 : -10, L < 0 ? 262 : -82, 0.04, '#ffe3bd', 0.6);
      c.restore();
    }
    if (o.brille !== false && !hinten) {
      const y = o.brilleAuf ? 0.04 : -0.6;
      linie(c, [F.lb(-88, o.brilleAuf ? 2 : 34), F.g(-0.5, y), F.g(0.5, y), F.lb(88, o.brilleAuf ? 2 : 34)].map((p) => [p[0], p[1]]), 0.11, '#4a2f1f');
      for (const s of [-1, 1]) {
        const P = [[0.05, -0.1], [0.2, -0.17], [0.42, -0.14], [0.5, 0.02], [0.4, 0.15], [0.2, 0.15], [0.06, 0.08]].map(([x, v]) => F.g(s * x, y + v));
        if (P[2][2] < 0.05) continue;
        flaeche(c, P, '#d6b071', w * 0.7);
        const m = [P.reduce((a, p) => a + p[0], 0) / 7, P.reduce((a, p) => a + p[1], 0) / 7], Q = P.map((p) => [mi(m[0], p[0], 0.72), mi(m[1], p[1], 0.72)]);
        flaeche(c, Q, o.brilleAuf ? 'rgba(120,150,150,.35)' : '#8fb3b8', 0.012);
        pinsel(c, [[mi(Q[1][0], Q[2][0], 0.2), Q[1][1] + 0.05], [mi(Q[5][0], Q[4][0], 0.2), Q[5][1] - 0.03]], 0.04, '#ffffff', { a: 0.75 });
      }
    }
  } else if (art === 'haartuch') {
    const hl = [[-180, -30], [-130, -30], [-104, -46], [-84, -40], [-66, -8], [-48, 18], [-26, 32], [0, 37], [26, 32], [48, 18], [66, -8], [84, -40], [104, -46], [130, -30]];
    const H = haarflaeche({ hl, vol: 0.05, zack: 0, art: 'tuch' }, 0, S);
    if (H) {
      weg(c, H.P);
      c.lineWidth = w * 1.8;
      c.lineJoin = 'round';
      c.strokeStyle = farbe(TUSCHE);
      c.stroke();
      c.fillStyle = quer(f, 0.42);
      c.fill();
      c.save();
      c.clip();
      for (let i = 0; i < 30; i++) { const p = S.k.lb(-90 + zuf(i, 1) * 180, 25 + zuf(i, 2) * 55); if (p[2] > 0.1) kreis(c, p[0], p[1], 0.035, farbe('#fff2dd', 0.9)); }
      bogenstrich(c, 0.95, L < 0 ? 190 : -10, L < 0 ? 262 : -82, 0.035, '#ffffff', 0.55);
      c.restore();
    }
    const q = S.k.lb(0, -62);
    if (q[2] > 0) for (const s of [-1, 1]) flaeche(c, [[q[0], q[1] + 0.02], [q[0] + s * 0.22, q[1] - 0.02], [q[0] + s * 0.3, q[1] + 0.2], [q[0] + s * 0.1, q[1] + 0.14]], f, w * 0.6);
  } else if (art === 'zipfel') {
    const d = o.knick ?? 0.25;
    const K = [[-0.98, -0.28], [-0.86, -0.75], [-0.5, -1.35], [-0.1 + d * 0.5, -1.95], [0.1 + d * 1.6, -2.28], [0.16 + d * 1.2, -1.85], [0.42, -1.3], [0.84, -0.75], [0.98, -0.28], [0, -0.42]];
    flaeche(c, K, quer(f), w, { ecke: 1.0 });
    pinsel(c, [[L * 0.62, -0.7], [L * 0.4, -1.1], [L * 0.16, -1.5]], 0.07, '#ffffff', { a: 0.45 });
    pinsel(c, [[-0.98, -0.3], [0, -0.44], [0.98, -0.3]], 0.13, dunkler(f, 0.25), { spitz: [0.7, 0.7] });
  } else if (art === 'stroh' || art === 'zylinder') {
    const h = art === 'stroh' ? 0.62 : 1.15, y = -0.68, b = 0.72;
    kreis(c, 0, y, 1.32, quer(f), 0.2, w);
    flaeche(c, [[-b, y - 0.02], [-b * 0.97, y - h], [0, y - h - 0.1], [b * 0.97, y - h], [b, y - 0.02], [0, y + 0.09]], quer(f), w, { ecke: 0.6 });
    linie(c, [[-b, y - 0.14], [0, y - 0.03], [b, y - 0.14]], 0.2, o.band || '#c2263a');
    pinsel(c, [[L * 0.55, y - h + 0.05], [L * 0.56, y - 0.26]], 0.05, '#ffffff', { a: 0.5 });
  } else if (art === 'schwester') {
    flaeche(c, [[-0.55, -0.82], [-0.62, -1.18], [0, -1.32], [0.62, -1.18], [0.55, -0.82], [0, -0.92]], quer(f, 0.2), w * 0.8, { ecke: 0.6 });
    kreis(c, 0, 0, 0, '#e02a2a');
    c.fillStyle = farbe('#e0303a');
    c.fillRect(-0.045, -1.23, 0.09, 0.26);
    c.fillRect(-0.13, -1.145, 0.26, 0.09);
  } else if (art === 'briefkasten') {
    // amerikanischer Briefkasten, sitzt ueber den Augen
    const h = -0.12;
    flaeche(c, [[-0.95, h], [-0.95, -0.85], [-0.7, -1.4], [0, -1.62], [0.7, -1.4], [0.95, -0.85], [0.95, h], [0, h + 0.05]], quer(f), w * 1.1, { ecke: 0.75 });
    linie(c, [[-0.8, h - 0.06], [-0.8, -0.85], [-0.56, -1.28], [0, -1.46], [0.56, -1.28], [0.8, -0.85], [0.8, h - 0.06]], 0.025, dunkler(f, 0.5), 0.8);
    kreis(c, 0, -1.2, 0.09, '#8d95a3', 0.09, 0.022);
    text(c, o.text || '14', 0, -0.7, 0.4, '#3a3440');
    const k = o.fahne ?? 1;
    c.save();
    c.translate(0.97, -0.62);
    c.rotate(mi(1.5, 0, k));
    linie(c, [[0, 0], [0, -0.72]], 0.075, '#c2182a');
    flaeche(c, [[0, -0.78], [0.36, -0.7], [0.36, -0.46], [0, -0.44]], '#ea2338', w * 0.6, { ecke: 0.4 });
    c.restore();
  } else if (art === 'toupet') {
    const K = [[-0.86, -0.5], [-0.8, -0.9], [-0.42, -1.18], [0.1, -1.24], [0.6, -1.06], [0.88, -0.62], [0.9, -0.38], [0.66, -0.5], [0.4, -0.42], [0.1, -0.52], [-0.24, -0.44], [-0.56, -0.54]];
    flaeche(c, K, quer(o.farbe || '#7a4a26'), w, { ecke: 1.0 });
    for (let i = 0; i < 8; i++) pinsel(c, [[-0.5 + i * 0.12, -1.08], [-0.6 + i * 0.18, -0.8], [-0.68 + i * 0.2, -0.58]], 0.016, dunkler(o.farbe || '#7a4a26', 0.6), { a: 0.8 });
    pinsel(c, [[-0.7, -0.72], [-0.5, -0.98], [-0.2, -1.1]], 0.03, '#ffe6c8', { a: 0.7 });
  }
  c.restore();
}

export function tropfen(c, x, y, h, S, { ton = ['#dff6fd', '#a9daf4', '#c4e6f6'], dreh = 0, dick = 1 } = {}) {
  c.save();
  c.translate(x, y);
  c.rotate(dreh);
  c.scale(h, h);
  const P = () => {
    c.beginPath();
    c.moveTo(0, -0.55);
    c.bezierCurveTo(0.07, -0.28, 0.3, -0.13, 0.3, 0.16);
    c.bezierCurveTo(0.3, 0.36, 0.17, 0.47, 0, 0.47);
    c.bezierCurveTo(-0.17, 0.47, -0.3, 0.36, -0.3, 0.16);
    c.bezierCurveTo(-0.3, -0.13, -0.07, -0.28, 0, -0.55);
  };
  P();
  c.lineJoin = 'round';
  c.lineWidth = Math.max(0.1, (S.lw * 1.15) / h) * dick;
  c.strokeStyle = farbe(TUSCHE);
  c.stroke();
  c.fillStyle = verlauf(c, -0.3, 0, 0.3, 0, [[0, ton[0]], [0.45, ton[1]], [1, ton[2]]]);
  c.fill();
  kreis(c, -0.11, 0.2, 0.075, farbe('#ffffff', 0.9), 0.12, 0, TUSCHE, 0.3);
  c.restore();
}

// ---------- Kopf ----------
// K: {gier, nick, gesicht, t, wind, nass, schweiss, traenen, brille, hut, hutversatz, px, lw, licht}
export function kopfton(look, licht) {
  const h = look.haarfarbe || '#6b4a3e';
  const dunkelheit = (0.3 * parseInt(h.slice(1, 3), 16) + 0.59 * parseInt(h.slice(3, 5), 16) + 0.11 * parseInt(h.slice(5, 7), 16)) / 255, hellhaar = dunkelheit > 0.6;
  return {
    hell: mhex(h, hellhaar ? '#ffffff' : '#e8a87c', dunkelheit < 0.2 ? 0.16 : 0.3), hell2: mhex(h, hellhaar ? '#ffffff' : '#c98a66', 0.12), mitte: h, tief: dunkler(h, hellhaar ? 0.1 : 0.3), dunkel: dunkler(h, hellhaar ? 0.26 : 0.6),
    strich: dunkler(h, hellhaar ? 0.5 : 0.72), rand: hellhaar ? dunkler(h, 0.75) : '#211317',
    glanz: look.glanz || mhex(h, '#fff3ea', hellhaar ? 0.95 : 0.86),
    ...(look.haartoene || {}),
  };
}
// hinter dem Rumpf / vor dem Rumpf: lange Haare, Zopf und Dutt gehoeren hinter den Kopf
export function malKopfHinten(c, K, look) {
  const F = FRISUREN[look.haar] || FRISUREN.kurz, ton = kopfton(look), w = K.lw, wi = K.wind || 0, s = Math.sin(K.gier), r = Math.cos(K.gier) < -0.2, L = K.licht.seite || -1;
  const quer = verlauf(c, L * 1.1, 0, -L * 1.1, 0, [[0, ton.hell], [0.4, ton.mitte], [1, ton.dunkel]]);
  if (F.lang && !r) {
    const q = Math.sin(K.t * 2.1) * 0.02 + wi * 0.25;
    flaeche(c, [[-1.0, -0.35], [-1.13, 0.2], [-1.1 + q, 0.75], [-1.02 + q * 2, 1.2], [-0.6 + q * 2, 1.28], [0, 1.18], [0.6 + q * 2, 1.28], [1.02 + q * 2, 1.2], [1.1 + q, 0.75], [1.13, 0.2], [1.0, -0.35], [0, -0.9]], quer, w * 1.1);
    for (const x of [-1, 1]) for (let i = 0; i < 4; i++) pinsel(c, [[x * (1.04 - i * 0.05), 0.0], [x * (1.0 - i * 0.05) + q, 0.6], [x * (0.92 - i * 0.07) + q * 2, 1.15]], 0.02, ton.strich, { a: 0.7 });
  }
  if (look.haar === 'dutt' && !r) dutt(c, K, ton, w, quer);
  if (look.haar === 'pferdeschwanz' && !r) schwanz(c, K, ton, w, quer);
}
function dutt(c, K, ton, w, f) {
  const p = kugel(K.gier, K.nick).lb(180, 52), l = Math.hypot(p[0], p[1]) || 1, d = p[2] < 0 ? 1.18 / Math.max(l, 0.55) : 1.0, x = p[0] * d, y = Math.min(p[1] * d, p[1]) - (p[2] < 0 ? 0.06 : 0);
  kreis(c, x, y, 0.36, f, 0.32, w * 0.95);
  for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, y + 0.02, 0.27 - i * 0.08, 0.23 - i * 0.075, 0.2, 0.5 + i, 4.4 + i); c.lineWidth = 0.018; c.strokeStyle = farbe(ton.strich, 0.8); c.stroke(); }
  pinsel(c, [[x - 0.24, y - 0.08], [x - 0.12, y - 0.21], [x + 0.03, y - 0.24]], 0.035, ton.glanz, { a: 0.8 });
}
function schwanz(c, K, ton, w, f) {
  const seite = Math.abs(Math.sin(K.gier)) > 0.12 ? -Math.sign(Math.sin(K.gier)) : 1, wi = K.wind || 0, q = Math.sin(K.t * 4.2) * 0.05 * (1 + 2 * Math.abs(wi)) + wi * 0.5, h = false; // auch von hinten seitlich: mittig sah der Zopf unverstaendlich aus
  const x0 = h ? 0 : seite * 0.62, y0 = h ? -0.35 : -0.72, sx = h ? 0 : seite;
  const P = h
    ? [[-0.12, y0], [-0.26 + q * 0.5, y0 + 0.45], [-0.22 + q, y0 + 1.0], [0.02 + q * 1.4, y0 + 1.42], [0.22 + q, y0 + 1.0], [0.25 + q * 0.5, y0 + 0.45], [0.12, y0]]
    : [[x0, y0 - 0.1], [x0 + sx * 0.42 + q * 0.6, y0 - 0.2], [x0 + sx * 0.78 + q, y0 + 0.18], [x0 + sx * 0.8 + q * 1.4, y0 + 0.75], [x0 + sx * 0.62 + q * 1.8, y0 + 1.25], [x0 + sx * 0.5 + q, y0 + 0.7], [x0 + sx * 0.36 + q * 0.5, y0 + 0.3], [x0, y0 + 0.22]];
  flaeche(c, P, f, w, { ecke: 1.0 });
  if (!h) for (let i = 0; i < 3; i++) pinsel(c, [[x0 + sx * 0.28, y0 - 0.04 + i * 0.07], [x0 + sx * (0.6 - i * 0.03) + q, y0 + 0.24 + i * 0.05], [x0 + sx * (0.68 - i * 0.05) + q * 1.4, y0 + 0.8]], 0.018, ton.strich, { a: 0.7 });
  kreis(c, x0 + sx * 0.08, y0 + 0.03, 0.1, farbe(ton.dunkel), 0.13, w * 0.5);
}

export function malKopf(c, K, look) {
  const F = FRISUREN[look.haar] || FRISUREN.kurz, L = K.licht.seite || -1, w = K.lw, G = K.gesicht, r = Math.cos(K.gier) < -0.2;
  const S = {
    k: kugel(K.gier, K.nick), gier: K.gier, lw: w, saat: look.saat || 0, px: K.px, licht: K.licht, rand: K.licht.rand, t: K.t, wind: K.wind || 0, nass: K.nass || 0,
    ton: kopfton(look), zug: '#1f1216', strich: Math.max(0.044, 0.05 * Math.pow(w / 0.06, 0.35)), dick: 1, nase: look.nase, vx: 0,
    wimpern: look.wimpern, lippen: look.lippen, ringe: look.augenringe, schlaefe: look.schlaefen, bart: look.bart, bartfarbe: look.bartfarbe || look.haarfarbe || '#4a3026', braue: look.braue, pupille: G.pupille ?? 1, milch: look.milchmund,
  };
  S.gl = S.ton.glanz;
  const H = F.hl ? haarflaeche(F, 0, S) : null;
  look.vorKopf?.(c, K, S); // Haken fuer eigene Zeichnung hinter der Kopfscheibe (Ohren, Tolle von hinten)
  // Tusche: zur Schattenseite versetzte Scheibe, dadurch schwillt die Kontur an
  const v = 0.034 + w * 0.12;
  c.fillStyle = farbe(TUSCHE);
  c.beginPath();
  kurve(c, kopfumriss(1 + w, 0, 0, S.saat));
  c.fill();
  c.beginPath();
  kurve(c, kopfumriss(1 + w * 0.9, -L * v, v * 0.9, S.saat));
  c.fill();
  const oben = F.oben && haarflaeche({ ...F, hl: F.oben, zack: 0.6 }, 0, S, { vol: 0 });
  if (H) {
    c.save();
    if (F.oben && oben && !r) {
      // Kranz: Kontur nur an den Seiten
      c.beginPath(); c.rect(-2, -0.62, 4, 3); c.clip();
    }
    weg(c, H.P);
    c.lineJoin = 'round';
    c.lineWidth = w * 2.1;
    c.strokeStyle = farbe(TUSCHE);
    c.stroke();
    c.restore();
  }
  // Gesicht
  const haut = look.haut || '#fdf6f5', schat = look.hautschatten || mhex('#d3c2dc', haut, look.haut ? 0.45 : 0);
  c.beginPath();
  const U = kopfumriss(1, 0, 0, S.saat);
  kurve(c, U);
  c.fillStyle = farbe(haut);
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = kreisverlauf(c, L * 0.2, -0.2, 0.74, 1.16, [[0, schat, 0], [0.4, schat, 0.1], [0.72, schat, 0.4], [1, schat, 0.85]]);
  c.fillRect(-1.2, -1.2, 2.4, 2.4);
  if (look.streif) {
    // Sonnenbraeune bis zur Hutkante; darueber bleibt ein blasser Streifen
    const B = [];
    for (let i = 0; i <= 14; i++) B.push(S.k.lb(mi(-90, 90, i / 14), 15).slice(0, 2));
    vieleck(c, [...B, [1.3, 1.3], [-1.3, 1.3]]);
    c.fillStyle = farbe('#f2c9a4', 0.62);
    c.fill();
    linie(c, B, 0.022, '#d79a72', 0.55, 0.9);
  }
  c.restore();
  if (H) {
    if (F.oben && oben) {
      c.save();
      c.beginPath();
      c.rect(-2, -2, 4, 4);
      oben.P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.closePath();
      c.clip('evenodd');
      haarmalen(c, F, H, S);
      c.restore();
      c.save();
      weg(c, H.P);
      c.clip();
      c.beginPath();
      oben.kante.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.lineWidth = w * 0.5;
      c.strokeStyle = farbe(S.ton.rand);
      c.stroke();
      c.restore();
      if (!r) { bogenstrich(c, 0.8, 222, 262, 0.05, '#ffffff', 0.95, [0.2, 0.2]); }
    } else haarmalen(c, F, H, S);
    if (F.art === 'tolle' && S.px > 12)
      for (const [l, b, dl, tief] of [[-39, 5, -7, 6], [-29, 6, -6, 4.5], [-17, 6, 5, 4], [-4, 7, 6, 3.2], [9, 6, 7, 4.2], [21, 6, 6, 3.4], [32, 6, 8, 5.5], [41, 4, 6, 4]]) {
        const p = [[l - b, 2.4], [l - b * 0.4, 3.4], [l + b * 0.4, 3.2], [l + b, 2.2], [l + b * 0.55 + dl * 0.4, -tief * 0.45], [l + dl, -tief], [l - b * 0.3 + dl * 0.3, -tief * 0.3]].map(([x, y]) => S.k.lb(x, glattwert(F.hl, l) * 0.35 + glattwert(F.hl, x) * 0.65 + y));
        if (p.every((q) => q[2] > 0.05)) form(c, p, farbe(S.ton.dunkel), 0.45);
      }
  }
  // Fahrtwindspitzen: spitz auslaufende Straehnen auf der Leeseite, eine gemeinsame Kontur, darauf die Farbe
  if (H && S.wind && F.art !== 'kranz' && F.art !== 'stoppel') {
    const s = Math.sign(S.wind), k = Math.abs(S.wind), Z = [], R = (w, q) => [Math.cos(w) * q, Math.sin(w) * q];
    for (let i = 0; i < 6; i++) {
      // Straehne: breit am Kopf, nach Lee geschwungen, spitz; die unteren sind kuerzer
      const w0 = (-90 + s * (-8 + i * 16)) * GR, b = s * 13 * GR, f = Math.sin(S.t * 12 - i * 1.1), len = (0.5 - 0.035 * i + 0.16 * zuf(i, 9)) * k, p = R(w0, 0.99);
      const T = [p[0] + s * len + 0.02 * i * s, p[1] - 0.03 * k + (0.075 * f + 0.02 * (i - 2)) * k], o = R(w0 - b * 0.9, 0.99), u = R(w0 + b * 0.9, 0.93), hoch = 0.1 * k + 0.03 * f * k;
      Z.push([R(w0 - b, 0.8), o, [mi(o[0], T[0], 0.5), mi(o[1], T[1], 0.5) - hoch], T, [mi(u[0], T[0], 0.45), mi(u[1], T[1], 0.45) - hoch * 0.55], u, R(w0 + b, 0.78)]);
    }
    const U = (P) => { c.beginPath(); c.moveTo(...P[0]); c.lineTo(...P[1]); c.quadraticCurveTo(...P[2], ...P[3]); c.quadraticCurveTo(...P[4], ...P[5]); c.lineTo(...P[6]); c.closePath(); };
    c.lineJoin = 'round';
    c.save();
    c.beginPath(); c.rect(-4, -4, 8, 8); c.arc(0, 0, 0.95, 0, TAU); c.clip('evenodd');
    for (const P of Z) { U(P); c.lineWidth = w * 1.7; c.strokeStyle = farbe(TUSCHE); c.stroke(); }
    c.restore();
    Z.forEach((P, i) => {
      U(P);
      c.fillStyle = verlauf(c, P[1][0], 0, P[3][0], 0, [[0, S.ton.mitte], [0.55, i % 2 ? S.ton.hell2 : S.ton.mitte], [1, S.ton.tief]]);
      c.fill();
      if (S.px > 24) { pinsel(c, [P[1], P[2], P[3]].map(([x, y], j) => [x, y + [0.05, 0.06, 0][j]]), 0.018, S.ton.dunkel, { a: 0.65 }); }
    });
    // Ansatz mit dem Deckhaar verschmelzen
    for (let i = 0; i < 12; i++) { const q = (-90 + s * (-22 + i * 9)) * GR; pinsel(c, [R(q, 0.74), R(q + s * 0.05, 0.84), R(q + s * 0.12, 0.95)], 0.05, i % 3 ? S.ton.mitte : S.ton.dunkel, { a: i % 3 ? 0.9 : 0.6 }); }
  }
  if (look.haar === 'dutt' && r) dutt(c, K, S.ton, w, farbe(S.ton.mitte));
  if (look.haar === 'pferdeschwanz' && r) schwanz(c, K, S.ton, w, farbe(S.ton.mitte));
  // Lichtkante gegen das Umgebungslicht (Nacht)
  if (S.rand) {
    const a = L > 0 ? [128, 218] : [52, -38];
    bogenstrich(c, 0.925, a[0], a[1], 0.05, S.rand, 0.28, [0.1, 0.1]);
    bogenstrich(c, 0.935, a[0] + (L > 0 ? 4 : -4), a[1], 0.02, S.rand, 0.95, [0.05, 0.3]);
  }
  c.save();
  c.beginPath();
  kurve(c, kopfumriss(1.01, 0, 0, S.saat));
  if (look.bart !== 'voll') c.clip();
  if (Math.cos(K.gier) > -0.45) gesicht(c, S, G);
  c.restore();
  // Ohrstoepsel, Ohrring
  if (look.ohr) {
    for (const s of [-1, 1]) {
      const p = S.k.lb(s * 84, -6);
      if (p[2] < 0.02 && !(Math.abs(K.gier) < 0.3 && s === -L * -1)) continue;
      const x = p[0] * 0.98, y = p[1];
      if (look.ohr === 'stoepsel') {
        linie(c, [[x, y], [x + s * 0.03, y + 0.24]], 0.12, TUSCHE);
        kreis(c, x, y, 0.1, '#f4f2f8', 0.1, 0.035);
        linie(c, [[x + s * 0.005, y + 0.06], [x + s * 0.03, y + 0.23]], 0.06, '#f4f2f8');
        kreis(c, x + 0.02, y, 0.02, '#4a4550');
      } else kreis(c, x, y + 0.14, 0.055, look.ohr, 0.055, 0.02);
    }
  }
  look.nachKopf?.(c, K, S); // Haken fuer eigene Zeichnung auf dem Kopf
  if (K.brille && look.brille) brille(c, S, look.brille, K.brille);
  if (K.hut) hut(c, S, K.hut, { ...(typeof look.hut === 'object' ? look.hut : {}), ...(K.hutopt || {}), versatz: K.hutversatz });
  // Schweiss
  if (K.schweiss > 0 && !r) {
    const T = [[1, 0.67, -0.4, 0], [-1, 0.7, -0.28, 0.45], [1, 0.8, 0.02, 0.7], [-1, 0.76, 0.12, 0.2]], n = K.schweiss > 1.6 ? 4 : K.schweiss > 1 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const [s, x, y, f] = T[i], lauf = n > 1 || K.schweiss > 0.95 ? (K.t * 0.45 + f) % 1 : 0, q = S.k.g(s * (K.gier < -0.1 && n === 1 ? -1 : 1) * (x + 0.1 * lauf), y + 0.5 * lauf * (n > 1 ? 1 : 0.35));
      if (q[2] < 0) continue;
      const h = 0.36 * kl(K.schweiss) * (n > 1 ? 0.8 * we(0, 0.12, lauf) * (1 - we(0.85, 1, lauf)) : 1);
      if (h > 0.03) tropfen(c, q[0], q[1], h, S);
    }
  }
  // Traenen
  if (K.traenen > 0 && !r) {
    for (const s of [-1, 1]) {
      const x = s * 0.3;
      if (K.traenen > 0.5) {
        const P = [];
        for (let i = 0; i <= 8; i++) P.push(S.k.g(x + s * (0.02 + 0.1 * (i / 8) ** 2) + 0.008 * Math.sin(i * 1.7 + K.t * 14), 0.17 + 0.62 * (i / 8)).slice(0, 2));
        pinsel(c, P, 0.13, '#5fb4e6', { a: 0.85, spitz: [0.6, 0.9] });
        pinsel(c, P, 0.075, '#d4f1fd', { a: 0.95, spitz: [0.5, 0.8] });
      }
      for (let j = 0; j < 2; j++) {
        const u = (K.t * 0.9 + j * 0.5 + (s > 0 ? 0.25 : 0)) % 1, q = S.k.g(x + s * 0.1 * u, 0.2 + 0.68 * u);
        if (q[2] > 0) tropfen(c, q[0], q[1], 0.24 * Math.min(1, u * 5) * kl(K.traenen + 0.3), S, { dick: 0.7 });
      }
    }
  }
  if (S.nass) {
    for (let i = 0; i < 7; i++) {
      const u = (K.t * (0.35 + 0.2 * zuf(i, 1)) + zuf(i, 2)) % 1, a = mi(-62, 62, zuf(i, 3)), q = S.k.g(Math.sin(a * GR) * 0.9, mi(-0.2, 0.85, u) * Math.cos(a * GR));
      if (q[2] > 0.1) { pinsel(c, [[q[0], q[1] - 0.09], [q[0], q[1]]], 0.028, '#9fc4e0', { a: 0.8 * S.nass, spitz: [0.1, 0.9] }); kreis(c, q[0], q[1], 0.02, farbe('#ffffff', 0.8 * S.nass), 0.026); }
    }
    // Spritzer auf der Oberkante
    const z = Math.floor(K.t * 14);
    for (let i = 0; i < 5; i++) {
      const q = mi(-150, -30, zuf(i, z)) * GR, R = 1.06 + w + F.vol + (K.hut ? 0.5 : 0), a = [Math.cos(q) * R, Math.sin(q) * R], d = 0.05 + 0.06 * zuf(i, z + 3);
      for (const s of [-1, 0, 1]) linie(c, [a, [a[0] + Math.cos(q + s * 0.8) * d, a[1] + Math.sin(q + s * 0.8) * d]], 0.014, '#e6f2ff', 0.75 * S.nass);
    }
    for (const s of [0, 1]) { const u = (K.t * 1.1 + s * 0.5) % 1; kreis(c, (s ? -0.1 : 0.12), 1.05 + w + u * u * 1.1, 0.022, farbe('#d5e9fb', 0.85 * S.nass * (1 - u)), 0.035); }
  }
}
