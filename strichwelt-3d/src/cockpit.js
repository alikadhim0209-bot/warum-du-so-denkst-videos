// Gemaltes Cockpit des weissen SUV (Szene C).
// Jede Ebene ist in den Bildkoordinaten (720x1280) ihrer Bezugszeit gemalt: 6.2 s, Airbag und Saeule 5.0 s.
// Bewegt wird ueber die Bildecken der Ebene (Homographie), dadurch passen Lage, Groesse, Drehung und Fluchtung.
import * as THREE from 'three';
import { rng } from './engine.js';

// ---------- Malhilfen ----------
const TAU = Math.PI * 2;
// Leinwand mit eigenem Massstab; c.px = Bildpunkte je Einheit (fuer Weichzeichner, die nicht mitskalieren)
function leinwand([x, y, w, h], s, malen) {
  const k = document.createElement('canvas');
  k.width = Math.round(w * s);
  k.height = Math.round(h * s);
  const c = k.getContext('2d', { willReadFrequently: true });
  c.scale(s, s);
  c.translate(-x, -y);
  c.px = s;
  c.lineJoin = c.lineCap = 'round';
  malen(c);
  return k;
}
// Zug durch Punkte: [x,y] = weich, [x,y,1] = Ecke
function zug(c, p, zu = true) {
  const n = p.length,
    g = (i) => (zu ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  c.beginPath();
  c.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const a = g(i - 1),
      b = g(i),
      d = g(i + 1),
      e = g(i + 2),
      L = Math.hypot(d[0] - b[0], d[1] - b[1]);
    const t = (u, v, w, ecke) => {
      if (ecke) return [0, 0];
      const m = Math.hypot(w[0] - u[0], w[1] - u[1]) || 1;
      return [((w[0] - u[0]) / m) * L * 0.33, ((w[1] - u[1]) / m) * L * 0.33];
    };
    const s = t(a, b, d, b[2]),
      f = t(b, d, e, d[2]);
    c.bezierCurveTo(b[0] + s[0], b[1] + s[1], d[0] - f[0], d[1] - f[1], d[0], d[1]);
  }
  if (zu) c.closePath();
}
// Punktliste aus Text: 'x,y x,y! ...' (! = Ecke)
const pkt = (t) =>
  t
    .trim()
    .split(/\s+/)
    .map((q) => (q.endsWith('!') ? [...q.slice(0, -1).split(',').map(Number), 1] : q.split(',').map(Number)));
const eck = (p) => p.map(([x, y]) => [x, y, 1]);
function verlauf(c, a, b, st) {
  const g = c.createLinearGradient(...a, ...b);
  st.forEach((s, i) => (Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)));
  return g;
}
// Verlauf senkrecht/waagerecht ueber echte Koordinaten: {720:'#..', 760:'#..'}
const senk = (c, o) => achse(c, o, (v) => [0, v]);
const waag = (c, o) => achse(c, o, (v) => [v, 0]);
function achse(c, o, f) {
  const k = Object.keys(o)
      .map(Number)
      .sort((a, b) => a - b),
    a = k[0],
    b = k[k.length - 1];
  return verlauf(
    c,
    f(a),
    f(b),
    k.map((v) => [(v - a) / (b - a), o[v]]),
  );
}
// Weichzeichner nur im Umkreis der Punkte rechnen (sonst sehr langsam); kleinste Radien entfallen
function mitBlur(c, r, fn, p, rand = 0) {
  c.save();
  if (r * c.px > 0.6) {
    if (p) {
      const x = p.map((q) => q[0]),
        y = p.map((q) => q[1]),
        e = r * 3 + rand + 4,
        x0 = Math.min(...x) - e,
        y0 = Math.min(...y) - e;
      c.beginPath();
      c.rect(x0, y0, Math.max(...x) + e - x0, Math.max(...y) + e - y0);
      c.clip();
    }
    c.filter = `blur(${r * c.px}px)`;
  }
  fn();
  c.restore();
}
function fuell(c, p, f, { blur = 0, a = 1, zu = true } = {}) {
  mitBlur(
    c,
    blur,
    () => {
      c.globalAlpha *= a;
      zug(c, p, zu);
      c.fillStyle = f;
      c.fill();
    },
    p,
  );
}
function strich(c, p, f, w, { blur = 0, a = 1, zu = false, dash, kappe } = {}) {
  mitBlur(
    c,
    blur,
    () => {
      c.globalAlpha *= a;
      if (dash) c.setLineDash(dash);
      if (kappe) c.lineCap = kappe;
      zug(c, p, zu);
      c.strokeStyle = f;
      c.lineWidth = w;
      c.stroke();
    },
    p,
    w,
  );
}
function drin(c, p, fn, zu = true) {
  c.save();
  zug(c, p, zu);
  c.clip();
  fn();
  c.restore();
}
// weicher Lichtfleck
function fleck(c, x, y, rx, ry, col, a = 1) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1),
    f = (k) =>
      col +
      Math.round(255 * a * k)
        .toString(16)
        .padStart(2, '0');
  for (const [s, k] of [
    [0, 1],
    [0.25, 0.8],
    [0.5, 0.42],
    [0.75, 0.13],
    [1, 0],
  ])
    g.addColorStop(s, f(k));
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
const rechteck = (x0, y0, x1, y1) =>
  eck([
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ]);
// Viereck mit runden Ecken
function rundeck(c, p, r) {
  const n = p.length,
    m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  c.beginPath();
  c.moveTo(...m(p[n - 1], p[0]));
  for (let i = 0; i < n; i++) {
    const e = m(p[i], p[(i + 1) % n]);
    c.arcTo(p[i][0], p[i][1], e[0], e[1], r);
    c.lineTo(...e);
  }
  c.closePath();
}
function schrift(c, t, x, y, h, { f = '#fff', w = 700, br, dreh = 0, schraeg = 0, bund = 'center', a = 1, blur = 0, fett = 0 } = {}) {
  c.save();
  if (blur) c.filter = `blur(${blur * c.px}px)`;
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(dreh);
  c.transform(1, 0, -schraeg, 1, 0, 0);
  c.font = `${w} ${h / 0.72}px "Libre Franklin"`;
  c.textAlign = bund;
  c.textBaseline = 'alphabetic';
  c.fillStyle = f;
  if (br) c.scale(br / c.measureText(t).width, 1);
  c.fillText(t, 0, h / 2);
  if (fett) {
    c.strokeStyle = f;
    c.lineWidth = fett;
    c.strokeText(t, 0, h / 2);
  }
  c.restore();
}
const mix = (a, b, t) => a + (b - a) * t;
const zahl = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const farb = (v) => `rgb(${v.map((x) => Math.round(x)).join(',')})`;
// Schattiertes Band (Lenkradkranz): Stationen [aussen, innen, [Farben von aussen nach innen]], dazwischen weich
function band(c, st, lage, { teil = 16, quer = 26 } = {}) {
  const cr = (a, b, d, e, t) => {
    const t2 = t * t,
      t3 = t2 * t;
    return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t2 + (3 * b - a - 3 * d + e) * t3);
  };
  const n = st.length,
    F = st.map((s) => s[2].map(zahl));
  const S = [];
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < teil + (i === n - 2 ? 1 : 0); j++) {
      const t = j / teil,
        q = [Math.max(0, i - 1), i, i + 1, Math.min(n - 1, i + 2)];
      const P = [0, 1].map((k) => [0, 1].map((z) => cr(...q.map((m) => st[m][k][z]), t)));
      const T = t * t * (3 - 2 * t);
      S.push([P[0], P[1], F[i].map((f, m) => f.map((v, z) => mix(v, F[i + 1][m][z], T)))]);
    }
  const at = (s, u) => [mix(s[0][0], s[1][0], u), mix(s[0][1], s[1][1], u)];
  const col = (s, u) => {
    let i = 0;
    while (i < lage.length - 2 && u > lage[i + 1]) i++;
    const t = (u - lage[i]) / (lage[i + 1] - lage[i]);
    return s[2][i].map((v, z) => mix(v, s[2][i + 1][z], t));
  };
  c.save();
  c.lineWidth = 0.9;
  for (let i = 0; i < S.length - 1; i++)
    for (let k = 0; k < quer; k++) {
      const u = k / quer,
        v = (k + 1) / quer,
        w = (u + v) / 2;
      const A = col(S[i], w),
        B = col(S[i + 1], w);
      c.fillStyle = c.strokeStyle = farb(A.map((x, z) => (x + B[z]) / 2));
      c.beginPath();
      c.moveTo(...at(S[i], u));
      c.lineTo(...at(S[i + 1], u));
      c.lineTo(...at(S[i + 1], v));
      c.lineTo(...at(S[i], v));
      c.closePath();
      c.fill();
      c.stroke();
    }
  c.restore();
}

// Stationen eines Bandes aus Text: je Zeile 'aussen innen Farbe Farbe ...'
const stationen = (t) =>
  t
    .trim()
    .split('\n')
    .map((z) => {
      const [a, b, ...f] = z.trim().split(/\s+/);
      return [a.split(',').map(Number), b.split(',').map(Number), f.map((h) => '#' + h)];
    });

// Messreihen als Text: je Zeile Farben ohne '#'
const farben = (t) =>
  t
    .trim()
    .split('\n')
    .map((z) => z.trim().split(/\s+/).map(zahl0));
const zahl0 = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
// Farbfeld: grobes Netz gemessener Farben (Spalten xs, Zeilen ys), weich ueberblendet
function farbfeld(c, xs, ys, tab, k = 10) {
  const F = farben(tab),
    nx = (xs.length - 1) * k,
    ny = (ys.length - 1) * k,
    [x0, y0] = [xs[0], ys[0]],
    [bx, by] = [xs[xs.length - 1] - x0, ys[ys.length - 1] - y0];
  const bild = document.createElement('canvas');
  bild.width = nx;
  bild.height = ny;
  const d = bild.getContext('2d'),
    im = d.createImageData(nx, ny);
  const lage = (n, L, a, b) =>
    Array.from({ length: n }, (_, i) => {
      const v = a + ((i + 0.5) / n) * b;
      let j = 0;
      while (j < L.length - 2 && v > L[j + 1]) j++;
      const t = (v - L[j]) / (L[j + 1] - L[j]);
      return [j, t * t * (3 - 2 * t) * 0.5 + t * 0.5];
    });
  const X = lage(nx, xs, x0, bx),
    Y = lage(ny, ys, y0, by);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const [a, s] = X[i],
        [b, t] = Y[j];
      for (let z = 0; z < 3; z++)
        im.data[(j * nx + i) * 4 + z] = mix(mix(F[b][a][z], F[b][a + 1][z], s), mix(F[b + 1][a][z], F[b + 1][a + 1][z], s), t);
      im.data[(j * nx + i) * 4 + 3] = 255;
    }
  d.putImageData(im, 0, 0);
  c.save();
  c.imageSmoothingQuality = 'high';
  c.drawImage(bild, x0, y0, bx, by);
  c.restore();
}

// ---------- Dachhimmel und Rand der Frontscheibe ----------
const himmel = (c) => {
  // die beiden Knicke rechts und links sind nur am Anfang im Bild
  const kante = pkt('-130,166! -63,186.4! 0,187.9 120,190 200,191.5 280,193 360,194 440,193.3 520,192.8 600,192.2 690,191.4 760,190.9! 850,162!');
  strich(
    c,
    kante.map(([x, y, e]) => [x, y + 1.1, e]),
    waag(c, { 0: '#0c0808', 240: '#161214', 420: '#221e20', 600: '#2c2729', 720: '#332d2f' }),
    2,
    { a: 0.95, blur: 0.3 },
  );
  const f = [[-130, -30, 1], ...kante, [850, -30, 1]];
  drin(c, f, () => {
    farbfeld(
      c,
      [-130, 6, 30, 80, 150, 240, 360, 480, 560, 640, 690, 715, 850],
      [-30, 10, 40, 80, 110, 135, 155, 168, 178, 192],
      `
      858076 8a8378 87837a 8a867a 8b897a 8f8e7e 918f80 8f8d7e 8c897b 8a867a 88847a 8c887d 827e74
      8a8278 918a7f 8e8a7e 918d81 929081 969485 989487 989584 969384 949084 928e82 938f83 88847a
      928b80 9a9388 9b9388 9d958a 9d998c a09d8e a29f8f a19e8f 9f9c8b 9d998d 9b978b 9c988c 908c81
      99948a a19c90 a49d91 a5a091 aaa696 aeab9c b0ad9e b0ad9e afab9c a9a498 a9a296 a5a194 9a968a
      9f9a8e a7a296 a8a396 ada899 b1ae9e b8b3a3 bbb8a7 b9b5a6 b6b2a3 b2aca0 aea99d aeaa9e a29e93
      a3a092 aba89a aeab9c b3aea0 bcb5a7 c3beae c5c2b1 c3c0b0 bdbaab b9b2a6 b5b0a4 b3aea2 a7a398
      adaa9c b5b0a4 b5b2a4 bdb9aa c4bfb0 c8c6b4 ccc9b8 cac7b8 c6c3b4 bebbae bbb5a9 bab5a9 aeaa9f
      b3aea2 bbb6aa bcb9ab c2bfb0 c9c5b7 cecbba d1cebe cecbbc cbc8ba c6c2b5 c0bcb0 bfbbaf b3afa4
      b6b2a6 bcb9ac c0bcb0 c5c2b4 cdc8ba d1cebe d5d2c2 d2cfc0 cecbbc c9c6b8 c4c1b4 c2bfb2 b6b3a7
      b6b2a8 bdb9ae c0bcb2 c6c2b8 cecabd d3d0c2 d8d5c6 d6d3c5 d1cdc0 ccc8bc c8c4b8 c5c1b5 b8b4aa`,
    );
    // Stoff: zarte, breite Farbwolken, teils roetlich, teils gruenlich
    const R = rng(41);
    for (let i = 0; i < 150; i++) {
      const x = -120 + R() * 960,
        y = -20 + R() * 200,
        q = 9 + R() * 15,
        f = R() < 0.5 ? '#c08f86' : '#8fa488';
      fuell(c, rechteck(x - q, y - q * 0.7, x + q, y + q * 0.7), f, { blur: 4, a: 0.035 + 0.05 * R() });
    }
    strich(c, kante, waag(c, { 0: '#e8e3dc', 200: '#f0ece2', 500: '#f4f0e8', 720: '#eae3dc' }), 3, { a: 0.95, blur: 0.4 });
  });
};
const leiste = (c) => {
  const p = pkt(
    '-20,60! -20,232.4! 0,231.4 60,229.5 120,227.2 200,223.4 280,219.9 360,216.4 440,213.3 520,210.7 600,208.4 690,206.7 740,205.9! 740,60!',
  );
  strich(c, p.slice(2, 13), '#f0f6ff', 2.4, { blur: 0.6, a: 0.4 });
  fuell(c, p, '#333335');
  drin(c, p, () => {
    farbfeld(
      c,
      [-20, 10, 60, 120, 180, 240, 300, 360, 420, 480, 540, 600, 660, 710, 850],
      [60, 196, 200, 205, 210, 216, 232],
      `
      2c2a2e 2c2a2e 2e2c30 302f30 323133 343334 363436 393839 393839 3a373a 3a3839 3a3638 38353a 363338 343138
      2c2b2f 2d2c30 2e2e32 303233 323335 343536 363638 393939 3a393a 3a393c 3a393b 3a383b 39363a 383539 363338
      2c2b2f 2d2c30 303032 323335 333436 353637 39383a 3a393a 3a393b 3b393c 3b393b 3a383b 38373c 38363b 363338
      2e2d32 2f2e33 313133 333335 343537 373739 3a393b 3b393c 3b393c 3b3a3d 3b393d 39383d 37363e 36353e 34333c
      303034 312f34 323234 343436 353638 373839 3a3a3b 3b3a3e 3b3a3e 3a3a40 393a42 383842 353644 343444 343442
      313035 313035 333335 353536 373639 373a3c 393a3e 393a42 393a42 383a42 373a44 353844 323644 303444 303440
      313035 313035 333335 353538 36373a 373a3e 383a40 383a42 383a42 383a42 373a44 353844 323644 303444 303440`,
    );
    // unten eine feine dunkle Kante, darueber ein Hauch Licht
    strich(
      c,
      p.slice(2, 13).map(([x, y]) => [x, y - 2.6]),
      '#4a4c58',
      1.4,
      { blur: 0.7, a: 0.4 },
    );
    strich(c, p.slice(2, 13), waag(c, { 0: '#0c0d10', 200: '#14141c', 460: '#1c1c2a', 720: '#22263a' }), 2.4, { blur: 0.4 });
  });
};

// ---------- Motorhaube, Wischer, Wasserkasten ----------
const haube = (c) => {
  const h =
    pkt(`-90,800! -90,758! -40,730 0,700.4 12.8,690 29.5,670 42,655 52.5,640 62.5,626 69,618.6 74.6,612.6 82.7,600 88,593.8 97,591! 121,588 140,583 160,577.6 180,576.5 203,570.5 226,567.4 250,566.8
    280,564.6 340,561.5 390,559.4 440,556 480,554 540,550.4 590,551.8 640,553.2 677,557.6 700,561.6 720,565.4 740,569 760,572.5 780,575.4 840,581! 840,800!`);
  // feiner dunkler Saum auf der Strasse
  strich(c, h.slice(2, 15), '#70707c', 1.5, { blur: 0.5, a: 0.5 });
  strich(c, h.slice(29, 38), '#70707c', 1.5, { blur: 0.5, a: 0.4 });
  fuell(c, h, '#f5f5f8');
  drin(c, h, () => {
    farbfeld(
      c,
      [-90, 60, 110, 160, 220, 300, 380, 460, 540, 620, 700, 840],
      [550, 575, 590, 605, 620, 632, 645, 660, 672, 690, 706, 720, 740, 760],
      `
      eef0f6 eff1f7 f0f1fa f5f4fd f1f1f7 f2f2f6 f5f5f7 f3f3f6 f5f5f7 f5f5f7 f6f5f9 f6f5fa
      eef0f6 eff1f7 f0f1fa f5f4fd f1f1f7 f2f2f6 f5f5f7 f3f3f6 f5f5f7 f5f5f7 f6f5f9 f6f5fa
      eef0f6 eff1f7 f1f1f8 f1f2f9 f1f3f7 f1f2f6 f5f4f7 f4f2f7 f5f5f7 f6f5f8 f6f5fa f6f5fa
      eef0f6 e9ebf4 f1f2f7 f1f2f6 f1f2f6 f2f2f6 f4f3f7 f5f4f8 f5f5f7 f6f6fa f6f6f9 f5f5f9
      eef0f6 ecebf5 f1f2f7 f1f2f6 f2f2f7 f4f4f9 f7f6fb f7f6fb f7f6fb f6f6fa f6f6f9 f4f2fa
      f0f1f7 ecebf7 f2f3f8 f3f4f8 f7f7fc f8f8fd faf9fe f9f8fd f9f8fd f6f6fa f6f6f9 f6f4fb
      f4f4fa edecf4 f7f8fc f7f8fc f8f9fd f8f9fe f9fafe fcfdff fdfeff fcfeff f0f8fc eef6fa
      f8f8fc f7f6fc f8f9fd f7f8fc f9faff fafbff fbfcff fcfdff fcfdff fbfcff e6f2f6 e2f0f4
      f8f8fc f6f5fa f5f6fa f5f6fa f9fbfe fcfdff fcfdff fcfdff fcfdff fcfdff e6f2f6 e2f0f4
      f8f8fc f5f4f9 f5f5fd f5f5fd f9fbfe fcfdff fcfdff fcfdff fcfdff fcfdff fcfdff fcfdff
      f1f3f3 f0f1f6 f2f0f8 f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd
      eef1f0 eef1f1 f0eef8 f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd
      f0f2f4 f0f2f3 f0eef8 f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd
      f4f4f8 f2f2f8 f0eef8 f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd f5f5fd`,
    );
    // Kotfluegel links der Fuge: kuehles Hellgrau, oben ein Stueck lila
    const fuge = pkt(
      '97.6,591.4 92.8,599.7 86.1,612 79.5,626 74.4,637.6! 70,643.6 62.4,655 58.4,660.6 50.4,669.4 43,677 34.6,683.6 25,690.4 15,697.4 8,701.6',
    );
    const k = [...pkt('-90,780! -40,736 0,706'), ...fuge.slice().reverse(), ...pkt('60,585! -90,660!')];
    fuell(
      c,
      k,
      senk(c, {
        592: '#f3eefd',
        600: '#ebe7f7',
        612: '#ecf1fa',
        622: '#e8e5f4',
        634: '#e7e4f0',
        655: '#e7e5ec',
        668: '#e5e8f1',
        682: '#ebecf2',
        696: '#eef0f4',
        712: '#edf0f0',
      }),
      { blur: 0.8 },
    );
    drin(c, k, () => {
      strich(c, h.slice(2, 14), '#cfccda', 3.4, { blur: 1.2, a: 0.7 });
      fleck(c, 82, 613, 6, 7, '#e4eef0', 0.8);
      fleck(c, 73, 628, 6, 6, '#ece8fa', 0.8);
    });
    strich(
      c,
      fuge.map(([x, y, e]) => [x + 1.7, y + 0.8, e]),
      '#ffffff',
      1.6,
      { blur: 0.5, a: 0.85 },
    );
    strich(c, fuge.slice(0, 11), senk(c, { 591: '#5a5c62', 600: '#33363c', 640: '#262830', 662: '#2c2e36', 676: '#54565e', 684: '#8a8b92' }), 1.45, {
      blur: 0.4,
    });
    strich(c, fuge.slice(9), waag(c, { 6: 'rgba(130,130,136,.2)', 20: '#a5a5ab', 34: '#808088', 44: '#606269' }), 1, { blur: 0.4, a: 0.8 });
    // lichter Rand der Haubenkante
    strich(
      c,
      h.slice(13, 37).map(([x, y]) => [x, y + 1.6]),
      '#ffffff',
      1.8,
      { a: 0.8, blur: 0.6 },
    );
  });
  // Schatten der Saeule auf der Haube
  fuell(
    c,
    pkt('-60,726! 0,712! 9,712.6! 7,715.6 3.4,719.4 -1,723 -6,729 -11,736.6 -17,743 -60,760!'),
    waag(c, { '-20': '#9296a6', 0: '#9a9ca8', 9: '#c4c6cc' }),
    { blur: 1.4 },
  );
  strich(c, pkt('4,721 14,717 24,715.6'), '#d8dce0', 1.6, { blur: 1.2, a: 0.6 });
  // Lichtkante entlang des Armaturenbretts
  strich(c, pkt('9,757 14.6,747 20,736 27.4,723.6 35,712.6 42.6,706'), '#ffffff', 2.4, { blur: 0.6, a: 0.9 });
  // graue Flaeche zwischen Haube und Wasserkasten
  const zw = pkt('58,694.4! 64,691.4 71,688.4 80,685.3 90,685 130,684.4 150,683! 130,687! 100,690.6! 64,694.2!');
  fuell(c, zw, senk(c, { 685: '#75737f', 688: '#8a8794', 692: '#a5a3b0' }));
  strich(c, zw.slice(0, 7), waag(c, { 58: '#3c3a48', 84: '#4b4957', 110: '#5c5a68', 150: '#3a3946' }), 1.5, { blur: 0.45 });
  strich(c, pkt('68,691.2 82,689.4 100,687.4 122,685.8'), '#a9a7b4', 1.1, { blur: 0.4, a: 0.7 });
  // Wasserkasten (schwarz)
  const k =
    pkt(`-90,726! 0,704.4 20,700.8 40,697 50,695 57,694.4 64,692.8 80,691 100,688.6 118,686.4 130,684.8 150,682.4 180,679.4 217,675.9 262,671.9 318,667.6 371,664.4 420,662.8 488,661.2 550,660.2 700,660
    760,658 840,653! 840,672! 760,675 700,676.8 548,679.4 451,680.6 330,682.2 262,683 205,685 165,687.8 130,690 100,690.8 80,692.6 64,694.6 57,696 50,700 43.6,706.2 20,711.2 0,716.4 -90,742!`);
  strich(c, k.slice(3, 24), '#ffffff', 2.6, { blur: 0.8, a: 0.7 });
  fuell(
    c,
    k,
    waag(c, {
      '-20': '#1a1a16',
      6: '#1e1e1c',
      18: '#1c1a14',
      30: '#1c1316',
      44: '#17131e',
      60: '#0b0a1c',
      90: '#090918',
      170: '#101118',
      260: '#1c1e20',
      460: '#212326',
      720: '#1f2220',
    }),
  );
  drin(c, k, () => {
    const R = rng(8);
    // unten fast schwarze Kante, oben ein Hauch Oliv
    strich(
      c,
      pkt('60,694.6 130,689 205,684.6 262,682 330,680.6 451,678.8 548,677.4 700,674.8 840,670'),
      waag(c, { 60: '#050512', 240: '#0a0d18', 330: '#02020a', 840: '#000006' }),
      9,
      { blur: 1.8 },
    );
    strich(c, k.slice(1, 23), '#101014', 1.6, { blur: 0.5, a: 0.9 });
    strich(c, pkt('-10,717 20,709.6 43,704.6 52,697'), '#040408', 2.4, { blur: 0.6, a: 0.9 });
    faeden(c, R, pkt('230,679 330,671 480,668 548,667'), 30, 2, '#2f3432', { a: 0.4, w: 2.4, lang: 22, blur: 1.2 });
    // schmale Lichtpunkte der Duesen
    for (const [x, y, b, a, f = '#a3a3a3'] of [
      [339, 674.6, 6, 0.4, '#45456a'],
      [396.6, 673.5, 10, 0.75],
      [437, 673.3, 9, 0.6],
      [467, 672.5, 7.4, 0.95, '#c4c4c0'],
      [494, 671.9, 8, 0.85],
      [518, 670.2, 8, 0.45],
      [524, 670.8, 8, 0.85],
      [722, 667, 9, 0.5],
    ])
      strich(
        c,
        [
          [x - b / 2, y + 0.2],
          [x + b / 2, y - 0.1],
        ],
        waag(c, { [x - b / 2 - 1]: 'rgba(90,92,96,.2)', [x]: f, [x + b / 2 + 1]: 'rgba(90,92,96,.2)' }),
        1.5,
        { a, blur: 0.4 },
      );
  });
  // Wischer: mattes Gummi, koernig, mit ausgefranster schwarzer Unterkante
  const w = pkt(
    `188.6,660.8! 214,657.8 244.9,654.7 286.9,650.2 324,646.2 370.9,641 408,637 442,635.4 475,634 550,631 640,634 700,637 740,636.6 840,628! 840,638! 740,646.6 700,646 640,643 550,640.9 500,643.1 454.1,645.4 403,648 356.1,653.3 300,659.2 245,665.2 212,669 189.8,671.2!`,
  );
  strich(c, w, '#ffffff', 3.4, { zu: true, blur: 0.8, a: 0.95 });
  fuell(
    c,
    w,
    waag(c, {
      189: '#3b3c3e',
      205: '#47484b',
      240: '#54565a',
      300: '#53565a',
      420: '#54565a',
      480: '#5a5b60',
      550: '#535358',
      700: '#2c3432',
      840: '#262e2c',
    }),
  );
  drin(c, w, () => {
    const R = rng(77),
      u = w.slice(15).reverse(),
      o = w.slice(0, 14),
      m = o.map(([x, y], i) => [x, y + 5]);
    faeden(c, R, m, 90, 3, '#6b6e74', { a: 0.5, w: 1.6, lang: 10, blur: 0.7 });
    faeden(c, R, m, 90, 3, '#34363b', { a: 0.5, w: 1.6, lang: 9, blur: 0.7 });
    strich(
      c,
      u.map(([x, y]) => [x, y - 1]),
      '#17181c',
      4,
      { blur: 1 },
    );
    strich(c, u, '#040407', 1.9, { blur: 0.4 });
    faeden(c, R, u, 70, 1.6, '#030306', { a: 0.9, w: 2, lang: 5, blur: 0.4 });
    strich(c, o, '#1c1d22', 1.9, { blur: 0.4, a: 0.95 });
    faeden(c, R, o, 40, 1, '#101116', { a: 0.8, w: 1.4, lang: 5, blur: 0.4 });
    strich(c, pkt('188.8,660 190,673'), '#101114', 3.4, { blur: 0.8 });
    for (let i = 0; i < 26; i++) fleck(c, 192 + R() * 16, 662 + R() * 6, 0.8, 0.8, R() < 0.5 ? '#6a6c70' : '#1c1d20', 0.7);
  });
};

// ---------- Armaturenbrett: obere Flaeche ----------
const oben = (c) => {
  const p = pkt(
    `10.6,760.4! 14.2,751.8 18.8,742 24.4,731.6 31.2,720.6 37.2,712.6 43.8,705.2 50.4,698 56.4,695.2 66,693.8 80,692.4 100,690.6 130,689.4 170.1,687.6 205,685.4 262,683 330,682.2 451,680.6 548,679.6 700,679.2 760,678.6 840,677! 840,754! 720,756.1 620,757.4 500,759 300,763 115,763.5 64,761.6 30,760.2`,
  );
  fuell(c, p, '#70758f');
  drin(c, p, () => {
    farbfeld(
      c,
      [0, 20, 60, 100, 150, 200, 260, 340, 420, 500, 560, 840],
      [670, 692, 704, 718, 730, 764],
      `
      6f718c 6f718c 6e728b 6f748b 6e758f 6f7692 6b759a 6d7596 6c7693 6c7591 6d7390 6d7390
      6f718c 6f718c 6e728b 6f748b 6e758f 6f7692 6b7598 6d7596 6c7693 6c7591 6d7390 6d7390
      70718b 6f718c 6c728e 6c738d 6f7592 70778f 757993 737893 717890 6f7691 70758f 70758f
      707085 707088 6c738d 6e758f 707792 727894 747a94 747994 777892 787992 74778f 74778f
      6e7088 6f728a 6d738e 717690 727892 727894 747a94 727993 777891 777993 737891 737891
      6f7085 6f7288 6f738e 727790 737892 727894 747a94 727993 777891 777993 737891 737891`,
    );
    strich(c, p.slice(0, 9), senk(c, { 696: '#4a485e', 716: '#4a4a5c', 730: '#33354a', 750: '#4c4d60', 762: '#6a6a7c' }), 1.7, {
      a: 0.85,
      blur: 0.4,
    });
    strich(c, pkt('62,695 80,693.6 130,690.8'), '#8f90a8', 1.2, { blur: 0.4, a: 0.4 });
    // blaue Lueftungsschlitze unter der Scheibe: fleckig blau und violett, oben eine helle Kante
    const oK = (x) => 684.3 - (x - 246) * 0.0132,
      uK = (x) => oK(x) + 7.4 + (x < 300 ? 0.6 : 0),
      zugK = (f, a, b) => Array.from({ length: 18 }, (_, i) => [mix(a, b, i / 17), f(mix(a, b, i / 17))]);
    fuell(
      c,
      [...zugK(oK, 245, 840), ...zugK(uK, 840, 245)].map(([x, y]) => [x, y, 1]),
      waag(c, {
        245: '#6a6ec0',
        249: '#6a6ab8',
        253: '#6272a8',
        262: '#5870b2',
        272: '#4f69b0',
        286: '#5a6cae',
        298: '#4d6cb6',
        306: '#5a70ac',
        318: '#5a6cb2',
        330: '#5f68b6',
        346: '#5d70b0',
        360: '#6069b4',
        376: '#4a6cba',
        388: '#5a64bc',
        404: '#506ac4',
        418: '#5964ba',
        434: '#5066ba',
        448: '#566cb4',
        468: '#5669ba',
        476: '#506ac2',
        490: '#6070b2',
        502: '#5c70ae',
        516: '#5e6cac',
        530: '#5e6ab0',
        549: '#5a6cb0',
        840: '#5a6cb0',
      }),
      { blur: 0.7 },
    );
    strich(
      c,
      zugK((x) => oK(x) - 0.4, 240, 840),
      waag(c, { 238: 'rgba(150,160,200,0)', 256: '#8d9cc4', 380: '#98a4d0', 470: '#a4b0d8', 840: '#a4b0d8' }),
      1.5,
      { blur: 0.4 },
    );
    for (let i = 0; i < 20; i++) {
      const x = i < 11 ? [252.6, 281.6, 310.4, 339.4, 367.8, 396.4, 424.6, 453.2, 480.6, 508.6, 537][i] : 537 + (i - 10) * 28.4,
        y = oK(x) + 0.8,
        q = Math.min(1, Math.max(0, (x - 330) / 150)); // nach rechts zunehmend geschwungen
      const steg = [
        [x - 0.9 * q, y],
        [x + 0.6 * q, y + 3.4],
        [x + 2.6 * q, y + 5.8],
        [x + 6 * q, y + 6.6],
      ];
      strich(
        c,
        steg.map(([a, b]) => [a + 1.6, b - 0.4]),
        '#33446e',
        4.4 - q,
        { blur: 0.8, a: 0.75 },
      );
      strich(c, steg, '#0e1a44', 2.6 - 0.5 * q, { blur: 0.55 });
      if (q < 0.4)
        strich(
          c,
          [
            [x + 1.8, y + 1],
            [x + 1.8, y + 6],
          ],
          '#3a4d78',
          1.6,
          { blur: 0.6, a: 0.8 },
        );
    }
    // Schatten des Bildschirms
    fuell(
      c,
      pkt('440,729! 482,733 520,732.4 553,731.8 640,731 752,733 742,745 728,757 716,770! 470,770!'),
      verlauf(c, [480, 732], [740, 750], ['#414563', '#3f4463', '#3e4464', '#3b4361', '#343a56']),
      { blur: 0.8 },
    );
    fuell(
      c,
      pkt('486,742 494,744.4 506,748.4 524,752.4 556,755.6 580,757 545,762 488,762'),
      verlauf(c, [494, 746], [560, 758], ['#7d8094', '#8a89a2', '#6e6d88', '#4c4b68']),
      { blur: 1.4, a: 0.95 },
    );
    // Unterkante: links weich, rechts als feine dunkle Linie ueber der hellen Blende
    strich(c, pkt('12,760 40,761 65,762.2 116,764.2'), waag(c, { 12: 'rgba(110,110,130,.5)', 35: '#73748c', 38: '#2f3048', 118: '#33344c' }), 1.3, {
      blur: 0.35,
    });
    strich(
      c,
      pkt('490,759 520,758.4 560,757.4 620,756.6 720,755.2 840,753.4'),
      waag(c, { 490: '#3c3a50', 520: '#55526c', 545: '#3f3f5e', 840: '#3a3c5c' }),
      1.6,
      { blur: 0.45 },
    );
    strich(c, p.slice(0, 7), '#3f4357', 1.3, { blur: 0.3, a: 0.8 });
  });
  // Fuss des Bildschirms
  const f = pkt('600,726! 603,738 607.4,747 612,755 622,755.4 634,756.2 650,757.4 662,757.2 678,755.6 692,753.8! 693,744 695,726!');
  fuell(
    c,
    f,
    waag(c, {
      604: 'rgba(52,53,66,0)',
      611: 'rgba(52,53,60,.7)',
      619: '#343435',
      640: '#333333',
      662: '#313131',
      682: '#2f3030',
      688: 'rgba(48,49,56,.75)',
      694: 'rgba(48,50,66,0)',
    }),
    { blur: 0.6 },
  );
  strich(
    c,
    pkt('613,754.8 622,755.4 634,756 650,757.4 662,757.2 678,755.4 691,753.8'),
    waag(c, { 612: 'rgba(24,22,36,.5)', 634: '#15141a', 660: '#08080c', 690: '#0a0a14' }),
    1.7,
    { blur: 0.4 },
  );
};

// ---------- Blende, Duesen, Klima, Fussraum ----------
function duese(c, { umriss, kanten, seiten, streben, tief = '#04040a' }) {
  const R = rng(31);
  strich(c, umriss, '#0a1022', 7, { zu: true, blur: 1.4, a: 0.7 });
  strich(c, umriss, '#02030a', 5, { zu: true, blur: 0.6, a: 0.85 });
  strich(
    c,
    umriss.slice(0, Math.ceil(umriss.length / 2)).map(([x, y]) => [x - 0.8, y - 1.6]),
    '#02030a',
    4,
    { blur: 0.6, a: 0.8 },
  );
  fuell(c, umriss, tief);
  for (const [p, f, w = 1.4] of seiten) strich(c, p, f, w, { blur: 0.45 });
  // Kanten: blauer Schein, darin die helle Lichtlinie
  for (const [p, blau, hell, d = 0.4, w = 1.8] of kanten) {
    strich(c, p, waag(c, blau), 3.6, { blur: 0.6 });
    strich(
      c,
      p.map(([x, y]) => [x, y + d]),
      waag(c, hell),
      w,
      { blur: 0.5 },
    );
  }
  // Lamellen: duenne, zerrissene Lichtkanten
  for (const s of streben) {
    const [a, b] = [s[0], s[s.length - 1]];
    strich(
      c,
      s,
      waag(c, {
        [a[0]]: 'rgba(150,148,160,.3)',
        [mix(a[0], b[0], 0.12)]: '#a4a1ae',
        [mix(a[0], b[0], 0.8)]: '#9c9aae',
        [b[0]]: 'rgba(120,120,150,.3)',
      }),
      1.2,
      {
        blur: 0.45,
        a: 0.8,
      },
    );
    faeden(c, R, s, 13, 0.7, '#e6e4ee', { a: 0.75, w: 1, lang: 7, blur: 0.35 });
    faeden(c, R, s, 7, 1, '#0a0a18', { a: 0.6, w: 0.7, lang: 3, blur: 0.4 });
  }
}
// Fuge der Tuer und schwarzer Spalt neben dem Kranz: liegen tiefer und wandern anders als das Armaturenbrett
const spalt = (c) => {
  strich(c, pkt('50.6,1013 46.4,1031 40,1053 33.4,1076 25,1102 14,1136'), '#2d313d', 1.6, { blur: 0.8, a: 0.9 });
  fuell(
    c,
    pkt(
      '53,1008.6! 57,1015 61.4,1024 66,1036 68.6,1043! 80,1044.6 128,1047! 128,1330! 84,1330! 74,1190 67.6,1112 62.6,1078 58,1056 54.6,1038 52.2,1022',
    ),
    '#010105',
    { blur: 0.7 },
  );
};
const vorn = (c) => {
  // dunkler Grund unter der Blende, links weich zur Tuer auslaufend
  const g = document.createElement('canvas');
  g.width = c.canvas.width;
  g.height = c.canvas.height;
  const d = g.getContext('2d', { willReadFrequently: true });
  d.setTransform(c.getTransform());
  d.px = c.px;
  d.lineJoin = d.lineCap = 'round';
  farbfeld(
    d,
    [-60, 25, 60, 100, 150, 220, 300, 380, 440, 500, 540, 600, 670, 720, 860],
    [826, 850, 864, 884, 910, 940, 975, 1010, 1045, 1062, 1100, 1150, 1330],
    `
      1a263a 1a263a 1a263a 1e2c41 2f394d 2f394d 0e1c1d 707080 707080 707080 72717e 686b7f 616476 595b71 52546a
      1a2234 1a2234 1a2234 293044 2f394d 2f394d 0e1c1d 68697a 68697a 68697a 6a687a 636374 585a6d 4f5466 4e5264
      0d1522 171c30 171c30 292b3e 303749 303749 0e1c1d 2a2836 535566 535566 555567 5e5e70 424858 484e5f 444d5e
      0d1522 0c1421 09131e 292b3e 303749 151b2c 0e1c1d 2a2836 2a2836 3d3b4c 3c3c4e 5e5e70 2e3945 2e3844 444d5e
      1e2631 0c141f 09121d 0c161e 121a26 151b2c 0e1c1d 2a2836 2a2836 282c3b 2a2d3c 262a39 232d40 283240 444d5e
      1d2530 0f1722 0f1722 0d1520 121a26 151e25 171f26 172028 172028 1f2430 202330 202330 232d40 283240 172027
      1a232e 171f2a 161f28 141c23 101823 141e24 151e26 161f26 1a1e28 1d1c2a 1a1e27 1b1e27 182026 192027 172027
      1a1e2a 181e29 1a242a 1c262b 151e25 161e26 151e26 171e27 172027 1b1f28 1a1e27 181f27 182027 172027 181f27
      1c1b29 191d29 171b27 171e23 131c23 161c26 151c26 161c27 181c27 181c27 191c27 181c27 181c25 181c25 191c26
      1c1b28 1a1d29 121925 020004 111a23 141a24 141a24 141823 131722 131722 1c1f2b 191c27 181b27 171b24 181c25
      1a1c28 1b1d2a 101824 101824 111520 121622 121521 111722 141722 141722 161622 161622 181b27 171b24 181c25
      1d1d29 161926 121927 121927 111421 141623 141824 151924 151723 151521 141522 141522 141522 171b24 181c25
      171723 151523 0c1422 0c1422 0c1422 141623 141824 151924 151723 151521 141522 141522 141522 141522 181c25`,
  );
  // Tuerkante links im Bild
  fuell(
    d,
    pkt('-60,836! 4,850 6,890 12,920 21,944 30,962 40,984 50,1008 38,1060 22,1115 8,1160 -60,1300!'),
    senk(d, { 836: '#1c1a30', 870: '#161c2a', 900: '#1d2430', 950: '#1e2632', 1000: '#1b1f2b', 1050: '#1d1c29', 1120: '#1b1c28', 1200: '#181824' }),
    {
      blur: 3.4,
      a: 0.8,
    },
  );
  fleck(d, 88, 1012, 40, 34, '#20282a', 0.7);
  // Fussraum rechts
  const fr = (p, f, b = 0.8) => fuell(d, p, f, { blur: b });
  d.fillStyle = waag(d, { 560: 'rgba(14,15,29,0)', 660: '#0d0e1d', 860: '#0c0b19' });
  mitBlur(d, 2, () => d.fillRect(560, 1055, 330, 520));
  fr(
    pkt('545,1055.6! 638.4,1053.4! 641,1076 646.6,1100 651.6,1121 658,1145 665,1165.6! 650,1155.4 636,1147 620,1140.4 608,1136 587,1130.6 545,1122!'),
    verlauf(d, [570, 1060], [650, 1150], ['#312d39', '#2d2b36', '#2e2c37', '#322e3b']),
  );
  fr(
    pkt(
      '638.6,1052.4! 662.4,1052.4! 667.5,1086 672.4,1127 678.5,1166 681,1240! 560,1240! 560,1124! 587,1130.8 608,1136.2 620,1140.6 636,1147.2 650,1155.6 665.4,1166! 658,1145 651.6,1121 646.6,1100 641,1076',
    ),
    senk(d, { 1052: '#050418', 1090: '#04031a', 1130: '#02051a', 1160: '#020618', 1200: '#040513', 1240: '#0a0b1a' }),
    1,
  );
  fr(pkt('570,1102! 584,1103.6! 586.6,1120 589.4,1133! 570,1140!'), '#0c0a18', 1.4);
  fr(pkt('592,1162! 600,1162.4 612,1168 624,1173.6 638.4,1182! 626,1183.6! 597,1184!'), '#33303c', 0.9);
  mitBlur(d, 4, () => {
    d.fillStyle = '#17172c';
    d.fillRect(585, 1217, 85, 60);
  });
  // Mittelkonsole und Sitz, nur zu Beginn sichtbar
  fr(
    pkt('738,1270 746,1260 756,1252 764,1240 780,1233 860,1230! 860,1290! 800,1290 780,1306 772,1322 762,1346 740,1340'),
    senk(d, { 1232: '#232130', 1262: '#271f2f', 1300: '#281f30', 1330: '#221a29' }),
    4,
  );
  fr(
    pkt('786,1272 800,1266 860,1262! 860,1520! 797,1416 770,1376 764,1350 772,1320'),
    senk(d, { 1262: '#161020', 1300: '#0c091a', 1340: '#110b19', 1380: '#140f16' }),
    5,
  );
  fr(
    eck(pkt('742,1343 746,1346 793,1416 860,1512 860,1560 680,1560 690,1380')),
    senk(d, { 1344: '#3c3846', 1390: '#403c4a', 1420: '#403a4b', 1560: '#3a3444' }),
    1,
  );
  fr(pkt('700,1360! 735,1394! 737,1420 733,1436 728,1440.6! 700,1440.6!'), '#17121e', 1.6);
  strich(d, pkt('745,1345 793,1416 860,1512'), '#5a5562', 1, { blur: 0.6, a: 0.5 });
  // linken Rand ausblenden
  d.globalCompositeOperation = 'destination-in';
  d.fillStyle = waag(d, { '-12': 'rgba(0,0,0,0)', 2: 'rgba(0,0,0,.4)', 24: 'rgba(0,0,0,1)', 860: 'rgba(0,0,0,1)' });
  d.fillRect(-60, 700, 1000, 900);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(g, 0, 0);
  c.restore();

  // helle Blende links
  const bl = pkt('10.6,760.6! 6,771 2.6,783 -0.6,797 -2.4,812 -3,835.4! 23,836.6 60,840 90,842.6 130,844! 140,770! 115,764.6! 65,763 40,761.4');
  fuell(c, bl, senk(c, { 761: '#c3c4d6', 784: '#bfc1ce', 808: '#acafc2', 832: '#7b82a0', 843: '#7680a0' }));
  // helle Blende rechts
  const br = pkt('480,758.6! 620,757 720,755.4 860,753! 860,829.6! 720,833 600,835.4 480,837.6!');
  fuell(c, br, '#cfd0db');
  drin(c, br, () => {
    farbfeld(
      c,
      [480, 540, 580, 620, 660, 700, 860],
      [750, 770, 785, 800, 812, 822, 829, 840],
      `
      d2d2df d0d0dc cccddc c9cbd8 cac9d5 c7c8d6 c4c6d5
      d0d2dd cfd1db cdd0d8 caccd8 cac9d7 c7c9d6 c5c7d4
      d4d4e0 d2d2de d1d1dd cfcedb cccbd9 cac9d7 c6c8d5
      d3d3df d2d2de d1d1dd cecdda cacad7 c8c7d5 c5c4d2
      cfceda cdcdd9 cbcbd8 c9c9d5 c5c4d2 c1c0ce bcbcca
      cbc9d7 cac9d6 c7c6d4 c4c4d1 bfbecd b8b7c7 b3b6c6
      c9c6d6 c8c7d5 c1c4d6 b5bdd3 afb7d7 a9b5d8 a4b2d4
      c9c6d6 c8c7d5 b8bed6 a4b2d2 a0aee2 9ab2e6 9ab2e6`,
    );
    strich(
      c,
      pkt('480,759.6 620,758.2 660,759.6 690,756.8 720,756.4 860,754'),
      waag(c, { 500: '#e4e2f6', 560: '#e2e2f8', 640: '#f0eff8', 700: '#dedeec', 860: '#d8d8e8' }),
      1.3,
      { blur: 0.4 },
    );
    // Lichtsaum vor dem Instrumentenrahmen
    strich(c, pkt('499,757 502.4,768 504.4,782 506,802 507.6,822 508.6,838'), '#f6f3ff', 3, { blur: 0.6 });
    // Fuge ueber der hellen Unterkante
    strich(
      c,
      pkt('507,834 530,833.7 560,833 590,831.8 612,831.4'),
      waag(c, { 506: '#5e5b70', 530: '#7f7c90', 566: '#84849a', 592: '#7f86aa', 614: 'rgba(130,140,180,0)' }),
      1.3,
      { blur: 0.45 },
    );
  });
  const lr = pkt('507,836 545,835.2 600,834.2 650,833 720,832 860,828.2');
  strich(
    c,
    lr.map(([x, y]) => [x, y + 4.6]),
    waag(c, { 505: 'rgba(150,150,165,.6)', 560: '#8e8e98', 610: '#7e86a2', 700: '#6a7290', 860: '#6a7290' }),
    1.1,
    { blur: 0.4, a: 0.8 },
  );
  strich(
    c,
    lr,
    waag(c, {
      505: '#ffffff',
      560: '#f4f4ff',
      584: '#dfe4f8',
      600: '#b8c6ec',
      616: '#93a4cc',
      640: '#7f92cc',
      660: '#6f86c4',
      690: '#5a7cc0',
      860: '#5a80c8',
    }),
    3,
    { blur: 0.4, kappe: 'butt' },
  );
  strich(
    c,
    lr.map(([x, y]) => [x, y + 2.8]),
    waag(c, { 505: '#0a0a12', 580: '#0c0e26', 640: '#020830', 860: '#020838' }),
    1.9,
    { blur: 0.4, kappe: 'butt' },
  );
  // Duesen
  duese(c, {
    umriss: pkt('49.4,880 51,871.8 55.4,867.4 62,866.4 80,867 130,868.8! 150,910.4! 95,908.8 66,907.8 59,906.2 55.6,901.6 52,893'),
    seiten: [
      [pkt('53,871 51.6,876 52.4,884 54.4,893 57.4,902'), '#181c22', 4],
      [pkt('54,868.4 51,871.6 49.4,876 49.8,884 52.4,893 55,901'), '#46525c', 1.4],
      [pkt('55,868 52.2,870 50.4,873.4 49.8,877'), '#aab4bc', 1.2],
    ],
    kanten: [
      [
        pkt('53,869.2 56.4,867.4 62,866.8 80,867.2 129.9,868.8'),
        { 50: '#33486e', 58: '#2d59c4', 90: '#2a5cc8', 130: '#1f50c0' },
        { 50: '#93a6bc', 57: '#5f8ee0', 70: '#3f78ee', 130: '#3a74ec' },
        0.5,
        2.2,
      ],
      [
        pkt('55.4,902 57.4,905 61,907 68,907.7 95,908.2 140,910'),
        { 54: '#5a74a8', 66: '#1f50c0', 140: '#1c4cc0' },
        { 54: '#dbe6ee', 59: '#a9c0dc', 66: '#4c7ae6', 90: '#2468e8', 122: '#2f70ee', 130: '#5a78dc', 140: '#5e88ee' },
        0.3,
        2.4,
      ],
    ],
    streben: [pkt('66.6,876.2 74,878.4 90,877.6 112,878.4'), pkt('68.4,886.8 78,888.4 90,888 113,888.8'), pkt('68.4,897 78,898.4 92,898 118,898.8')],
  });
  duese(c, {
    umriss: pkt(
      '552,878 554.6,872.4 560.1,870 590,869.2 618,868.2 645.9,867.4 651,869.4 653,874.4 652.4,882 650.4,894 647.4,898.6 642,900.6 620,901.4 590,902 562,902.6 556,901.2 552.6,896.6 551.8,888',
    ),
    seiten: [
      [pkt('553.6,877 552.6,884 553,891 555,898'), '#202a33', 2.2],
      [pkt('651.4,875 651,882 649.6,890 648,896'), '#6a7084', 1.3],
      [pkt('655,876 654.6,884 653,893 651,900'), '#1c2e4c', 1.4],
    ],
    kanten: [
      [
        pkt('552.4,876.6 555,872.6 558,870.8 562,870.2 590,869.5 618,868.5 645.2,867.7 650,868.9 653.4,872.4'),
        { 552: '#26396a', 560: '#3a4c94', 600: '#34458e', 630: '#33509a', 654: '#4a5c90' },
        {
          552: '#4a62a4',
          557: '#7f95cc',
          561: '#ffffff',
          592: '#ffffff',
          606: '#d9e0fa',
          620: '#aabcf2',
          642: '#a8c0fa',
          650: '#c6d2f2',
          654: '#8e9cc0',
        },
        0.8,
        2.3,
      ],
      [
        pkt('553.6,898.4 557,901 562,901.9 590,901.2 620,900.5 641,899.8 646.6,897.8 649.4,893.6'),
        { 553: '#4a5488', 562: '#7d86c0', 596: '#4a64be', 638: '#4766c4', 650: '#5a6a98' },
        {
          553: '#c9cde4',
          559: '#ffffff',
          580: '#ffffff',
          594: '#a9b8f6',
          620: '#92aef4',
          636: '#a4bcf6',
          642: '#f4f6ff',
          647: '#ffffff',
          650: '#98a0b4',
        },
        0,
        2.2,
      ],
    ],
    streben: [pkt('570,878 597,877.2 618,876.8 636,876'), pkt('570,885.4 600,885 634,884.2'), pkt('567.4,893.4 600,893 638,891.6')],
  });
  duese(c, {
    umriss: pkt(
      '690.6,877.6 694,872 700.4,868.4 708,866.8 750,865 795,863.8 801,866.6 803,876 802,886 798,894 790,898.2 750,899.4 704,899.8 697.6,898.4 694,893 691.4,885',
    ),
    seiten: [
      [pkt('692.4,878 692.6,886 695,894'), '#4a4656', 2],
      [pkt('801,868 803,876 802,886 799,893'), '#8c90ae'],
    ],
    kanten: [
      [
        pkt('690.4,878 693,873.6 698,870 704.6,867.8 712,867 750,865.2 795,864 802,867.4'),
        { 690: '#1c2440', 700: '#33408a', 712: '#3a54b0', 803: '#3a54b0' },
        { 690: '#c2c0d0', 695: '#ffffff', 702: '#eef2ff', 708: '#a9bcf6', 716: '#7f9ef4', 803: '#7f9ef4' },
        0.8,
        2.4,
      ],
      [
        pkt('694.2,895.6 698,898 704,898.7 750,898.5 790,897.3 798,892.6'),
        { 694: '#6a74a4', 704: '#3058c4', 800: '#3058c4' },
        { 694: '#dfe4f4', 700: '#c6d8fa', 707: '#6f9cf6', 760: '#5f90f6', 800: '#5f90f6' },
        0,
        2.4,
      ],
    ],
    streben: [pkt('709,875 740,874.2 778,873'), pkt('709,883 740,882.4 777,881'), pkt('708,890.8 740,890.2 776,889')],
  });
  // Klimabedienung
  const kl = pkt(
    '556.4,981 558.6,966 561.6,950 565.5,935.1 569.2,921.8 571.7,914.6 576,909.6 583.9,906 620,905 700,902.4 738,901.4 748,902.8 757.6,912.4! 751,926 743,952 737,970 733,979 727,985.6 640,989.1 570,989.5 559.8,987.3',
  );
  strich(c, pkt('755,914 750,932 742,956 736,978'), '#15181d', 13, { blur: 4, a: 0.8 });
  fuell(c, kl, senk(c, { 903: '#16182a', 925: '#0f1014', 945: '#101013', 975: '#0f0f14', 989: '#12141c' }));
  drin(c, kl, () => {
    fleck(c, 600, 930, 40, 16, '#0a0c1c', 0.5);
    fleck(c, 602, 948, 14, 9, '#06100e', 0.7);
    fleck(c, 690, 920, 40, 12, '#10140f', 0.6);
    // Wulst am oberen Rand: matt blau-violett, unten scharf begrenzt
    const w = pkt('568,922! 572,915 578,916.8 588,916.6 600,914.8 620,913.4 640,912.6 670,911.4 700,909.8 757,907.8! 757,895! 568,895!');
    fuell(
      c,
      w,
      waag(c, {
        570: '#242b38',
        580: '#2c3c5a',
        592: '#384a78',
        606: '#465276',
        624: '#525470',
        640: '#5e5e7c',
        655: '#54536a',
        680: '#52526c',
        700: '#5e5c78',
        757: '#605e7c',
      }),
      { blur: 0.7 },
    );
    drin(c, w, () => {
      strich(c, pkt('574,909.6 584,906.6 600,905.8 640,904.6 700,902.6 757,901.4'), '#1d2a5c', 3.2, { blur: 0.9, a: 0.85 });
      strich(
        c,
        pkt('586,915.6 600,913.4 620,912 640,911 670,910 700,908.6 757,906.8'),
        waag(c, { 584: 'rgba(130,140,160,.2)', 596: '#8a90a8', 640: '#7f7f9e', 670: '#6f6d86', 704: '#8c89a2', 757: '#8c89a2' }),
        1.5,
        { blur: 0.6, a: 0.75 },
      );
      // rechts endet der Wulst in einem hellen Glanz mit grauer Ecke
      fuell(c, pkt('716,908.6 740,907 748,904 758,912.6! 750,912 742,911 716,911.6!'), '#5d6478', { blur: 0.8, a: 0.7 });
      strich(c, pkt('706,906.2 724,905.4 742,904.6'), '#4a5270', 2, { blur: 0.8, a: 0.6 });
      strich(
        c,
        pkt('708,909.6 720,908.8 734,908 746,908.2 750,909.6'),
        waag(c, { 708: 'rgba(170,172,190,0)', 720: '#c9cad4', 730: '#fbfcff', 744: '#f4f6fa', 750: '#9aa0ac' }),
        2.5,
        {
          blur: 0.6,
        },
      );
      fleck(c, 581.4, 911.6, 1.8, 1.6, '#93a4cc', 0.9);
      fleck(c, 586, 910, 9, 4, '#4460a4', 0.6);
      faeden(c, rng(12), pkt('584,911 620,908.4 660,907.4 716,905.6'), 40, 2.6, '#a6a6c4', { a: 0.16, w: 1.2, lang: 9, blur: 0.7 });
    });
  });
  // doppelte Lichtkante zwischen Duese und Bedienfeld
  strich(
    c,
    pkt('588,905 620,904.2 660,903.2 700,902 748,900.8'),
    waag(c, { 586: 'rgba(110,130,180,.2)', 612: '#6a80b8', 640: '#8297cc', 662: '#8e9cc4', 684: '#6a7496', 706: '#9aa8cc', 750: '#7a80a8' }),
    1.2,
    { blur: 0.45 },
  );
  strich(c, pkt('648,905.6 680,905 700,904.2 748,903'), '#191c36', 1.3, { blur: 0.5, a: 0.85 });
  const rk = pkt('557,979 558.8,965 561.8,950 565.7,935.1 569.5,921.6 571.4,914.6! 575.6,911 582.4,907');
  strich(
    c,
    rk.map(([x, y]) => [x + 1.6, y + 0.6]),
    '#05060c',
    1.4,
    { blur: 0.5, a: 0.8 },
  );
  strich(c, rk, senk(c, { 907: '#6c7494', 913: '#a9a8bc', 926: '#8f8e9c', 940: '#c4c2ca', 954: '#b4b2be', 966: '#d2d0da', 979: '#a4a2b0' }), 1.3, {
    blur: 0.4,
  });
  strich(c, pkt('560.4,984.4 564,986.6 569,988.2'), '#6c6e76', 1.2, { blur: 0.45, a: 0.9 });
  strich(c, pkt('569,988.2 582,989.2'), '#2c3036', 1.2, { blur: 0.5 });
  strich(c, pkt('608,988.4 640,987.6'), '#4a4d52', 1.1, { blur: 0.5 });
  strich(c, pkt('664,986.8 682,986.4 698,985.8'), waag(c, { 664: '#454a4c', 682: '#767c7c', 698: '#54595c' }), 1.2, { blur: 0.45 });
  strich(c, pkt('724.4,984.4 727.4,983 729.6,981.6'), '#a9adaf', 1.6, { blur: 0.5, a: 0.9 });
  strich(c, pkt('733,977 736,970 739,961'), '#3c4348', 1.6, { blur: 0.8, a: 0.7 });
  // Beschriftung: im Video nur noch in Bruchstuecken lesbar
  const T = (t, x, y, h, br, f = '#ffffff', w = 700, s = 1.1, bruch = '') =>
    grob(
      c,
      [Math.round(x - br / 2 - 5), Math.round(y - h / 2 - 4), Math.round(br + 11), Math.round(h + 9)],
      (k) => {
        schrift(k, t, x, y, h + 0.6, { br: br + 1, f: '#000006', schraeg: 0.35, dreh: -0.012, fett: 1.2, a: 0.7 });
        schrift(k, t, x, y, h, { br, f, w, schraeg: 0.35, dreh: -0.012 });
        if (bruch)
          for (const [a, b] of pkt(bruch))
            strich(
              k,
              [
                [a + 0.6, b - 0.9],
                [a - 0.6, b + 0.9],
              ],
              '#07070e',
              1.1,
              { a: 0.85 },
            );
      },
      s,
    );
  T('A/C', 598, 932.8, 4.2, 13.8, '#f0f0ea', 700, 1.1, '594.6,931 598.8,932.4 602.6,934.6 593.2,935');
  T('MAX', 629.6, 932.4, 4.2, 17.6, '#ffffff', 700, 1.1, '623.4,934.6 626.6,931.2 631.4,934 634.4,931 636.6,934.2 621.4,931');
  T('FRONT', 663, 931.2, 4.2, 26, '#ffffff', 700, 1.1, '652.6,930.4 653.4,933 656.4,930 661.4,929.4 666.2,933.4 671.4,929 673.6,932.8 675.6,930');
  T('REAR', 695.4, 930.4, 4.2, 20.4, '#ffffff', 700, 1.1, '687.8,929 691.6,930.4 692.8,932.6 696.6,929 700.8,932.4 703,930.4');
  T(
    'MODE',
    728.6,
    929.6,
    4.2,
    21.6,
    '#ffffff',
    700,
    1.1,
    '719,928.6 718.4,931.4 723.6,928.6 726.6,931.6 731.6,929 733.4,931 736.4,928.4 738.6,931.4 739.4,929',
  );
  strich(c, pkt('590.4,938.8 600,938'), waag(c, { 590: '#8f8f88', 598: '#e8e8dc', 600: '#c8c8c0' }), 1.3, { blur: 0.45 });
  T('72', 599, 955.6, 5, 13.4, '#ffffff', 700, 1.4);
  T('AUTO', 656.2, 954.2, 4.2, 21.6, '#ffffff', 500, 1.1, '648.4,955.8 652.4,953.4 657.4,956 659.6,952.6 664.4,956.2');
  T('72', 714.6, 952.8, 5, 13.4, '#ffffff', 700, 1.4);
  for (const [x, y] of pkt('596,971 653.6,969.8 711.2,968.4')) regler(c, x + 0.7, y + 0.4);
};
// silberner Drehregler, Mitte der Kappe
function regler(c, x, y) {
  c.save();
  c.translate(x, y);
  // dunkler Schaft, links schimmert die Kante
  fuell(c, pkt('-19,-3 -15,-8.6 0,-10.6 11,-8.4 14,0 15,8 13,16 0,18 -10,17 -16,11'), '#040510', { blur: 1.6, a: 0.95 });
  fuell(
    c,
    pkt('-18.4,-2! -14,8 -10,10 0,6 14,7! 13.6,13 11,17 0,18.4 -9,17.4 -14,12 -18,4'),
    verlauf(c, [-18, 0], [14, 10], ['#1a2c36', '#141c20', '#1d211f', '#1c1f20', '#101116']),
    { blur: 0.8 },
  );
  strich(c, pkt('-18,-2 -17.6,4 -14.4,10.6'), '#3a525a', 1.2, { blur: 0.6, a: 0.7 });
  // Kappe: gekippter Zylinder, Glanzstreifen laufen schraeg mit
  const p = pkt('-16.6,-3.4! -14,-5.4 -8,-7.6 0,-8.8 6,-7.8 10.4,-5.8 12,-1 13.6,6.8! 9,5.4 3,4.9 -3,5.8 -8,7.8 -11.8,10! -14.4,4');
  drin(c, p, () => {
    c.save();
    c.transform(1, 0, 0.32, 1, 0, 0);
    c.fillStyle = waag(c, {
      '-17': '#7f8fbc',
      '-15.6': '#5a74b4',
      '-13.6': '#5f80c4',
      '-12.4': '#7f9ad4',
      '-11': '#4f68b0',
      '-9.6': '#6f88cc',
      '-8.2': '#d4e2fa',
      '-6.4': '#ffffff',
      '-4.4': '#eef0fb',
      '-2.8': '#b4b8d2',
      '-1': '#a0a4c4',
      1.4: '#bcbedc',
      4: '#c4c8ea',
      7: '#d2d8f8',
      9.4: '#b6bce0',
      13: '#7c84ac',
    });
    c.fillRect(-24, -12, 46, 28);
    c.restore();
    strich(
      c,
      pkt('-17,-3.2 -14,-5.2 -8,-7.4 0,-8.6 6,-7.6 11,-5.4'),
      waag(c, { '-17': '#8fa4d4', '-6': '#e8f0ff', 2: '#f0eefc', 11: '#a4a4cc' }),
      1.3,
      { blur: 0.5, a: 0.8 },
    );
    strich(c, pkt('-2,-6.2 5,-5.6 10,-3.4'), '#8b8db0', 1, { blur: 0.5, a: 0.5 });
    strich(c, pkt('-11.6,9 -8,6.9 -3,4.8 3,4 9,4.5 14,6'), waag(c, { '-11': '#8aa0d8', '-6': '#f4f8ff', 4: '#eef2ff', 13: '#c0c8f0' }), 1.6, {
      blur: 0.5,
      a: 0.9,
    });
  });
  strich(c, pkt('-12.4,10.8 -8,8.8 -3,6.8 3,5.9 9,6.4 14.4,8'), '#05060e', 1.5, { blur: 0.5, a: 0.9 });
  c.restore();
}

// ---------- helle Blende links (Bezug 5.0 s, liegt schraeg zur uebrigen Front) ----------
const blende = (c) => {
  const p = pkt(
    '78.6,683.4! 75.6,688.4 73.2,695 71.4,703 69.8,711 68.6,719 68.2,730 67.6,743.4! 88,743.6 104,744.8 124,746.6 176,750.4! 176,687! 150,686 120,684.8 100,683.8 90,683.4',
  );
  strich(c, pkt('74.6,690.6 72,698 69.8,706 68,714 67,722 66.6,732 66,743'), '#04040a', 1.8, { blur: 0.6, a: 0.75 });
  strich(c, pkt('74.4,691 72,697 70.4,703'), '#04040a', 2.6, { blur: 0.5 });
  fuell(c, p, '#bfc0ce');
  drin(c, p, () => {
    farbfeld(
      c,
      [66, 84, 96, 108, 120, 132, 144, 176],
      [682, 696, 706, 714, 722, 730, 739, 752],
      `
      bec1cc c0c2cc bfc1d1 c1c2d5 c2c3d5 c3c4d7 c5c6da c7c8dc
      c0c2cb bfc1ce bec0cf bec0cf c0c2d1 c3c4d4 c4c5d5 c5c7d6
      babbc9 bbbdcc bbbdcc bbbdcc bcbecd c0c2d1 c3c4d4 c4c5d6
      b4b4c3 b3b4c4 b5b6c6 b3b5c6 b7b9c8 bcbece bfc1cf c2c4d4
      a8a9bc a8aabd a7a9bc a7a8bc aeb1c5 b4b8ce bcbecd c0c2d2
      9a9bb0 9498b1 9498b0 9698ae a09faf a2aac6 b4b8c8 bcbece
      8a8c9f 7f86a0 7a84a3 8388a2 8a8ca2 959eb8 a8aec0 b0b4c6
      8a8c9f 7c839e 7882a2 7c83a2 80869f 8d97b2 a0a6ba a8aec0`,
    );
    // Schlagschatten der Instrumentenhaube: gebogene Kante, am Rand dunkler als in der Flaeche
    const s = pkt('176,692! 163,702 154,708.6 146,716 139.6,724 134,732 127,744 124,753! 176,756!');
    fuell(c, s, verlauf(c, [162, 704], [146, 746], ['#9097a9', '#8a92a6', '#838ba3', '#7c849e', '#757a9a']), { blur: 2.6 });
    drin(c, s, () => strich(c, s.slice(1, 5), '#747d92', 3.4, { blur: 2, a: 0.6 }));
    fleck(c, 150, 742, 12, 7, '#75708e', 0.5);
    fleck(c, 118, 735, 12, 8, '#9c92a2', 0.4);
    strich(
      c,
      pkt('80,684.8 100,685.2 122,686.2 170,688'),
      waag(c, { 78: 'rgba(214,214,228,.3)', 100: '#cdcee0', 125: '#d2d3ea', 150: '#dedff8', 170: '#dedff8' }),
      1.4,
      { blur: 0.35 },
    );
    strich(c, pkt('77,687.6 74.2,695 72.2,703 70.8,711 69.6,719 69.2,730 68.8,743'), '#e6e6f0', 1.5, { blur: 0.4, a: 0.85 });
    // Lichtsaum vor dem Instrumentenrahmen
    strich(
      c,
      pkt('163.4,687 161.2,694 160,702 159.6,712 159.6,730 159.8,749'),
      senk(c, { 687: '#e4e4f0', 702: '#c6c8d8', 716: '#acb1c4', 750: '#9aa2bc' }),
      1.2,
      { blur: 0.4 },
    );
    strich(c, pkt('68,742.6 90,743'), '#a7a9b6', 1.2, { blur: 0.5, a: 0.8 });
  });
  strich(c, pkt('78,682.6 90,682.6 100,683.2 120,684.2 170,685.8'), waag(c, { 78: '#6c6e84', 96: '#6a6c84', 102: '#33344c', 170: '#33354e' }), 1.4, {
    blur: 0.35,
  });
  strich(c, pkt('67,745 86,745.2'), '#1b1b2c', 2, { blur: 0.6 });
  // blaue Leuchtlinie: tief blau, untere Kante hell, darunter schwarze Rille
  const l = pkt('90,743 104,744.2 124,746 150,747.8 176,749.4');
  strich(
    c,
    l.map(([x, y]) => [x, y + 3.8]),
    '#020a2a',
    1.8,
    { blur: 0.5 },
  );
  strich(c, l, waag(c, { 88: '#3a58a6', 96: '#2a55b2', 110: '#1a48b4', 176: '#0d3aa8' }), 4.6, { blur: 0.5 });
  strich(
    c,
    l.map(([x, y]) => [x, y - 0.2]),
    waag(c, { 88: '#3658b0', 118: '#1d4cc0', 140: '#0c3cc2', 176: '#1244b8' }),
    1.8,
    { blur: 0.5, a: 0.8 },
  );
  strich(
    c,
    l.map(([x, y]) => [x, y + 1.5]),
    waag(c, { 88: '#4a78cc', 110: '#4a78dc', 176: '#4f80e8' }),
    1.5,
    { blur: 0.4 },
  );
};

// ---------- hinter dem Lenkradkranz: geschliffener blauer Einsatz, Glas, dunkler Keil ----------
const hinten = (c) => {
  // dunkler Raum mit blauem Schimmer links des Kranzes
  fuell(
    c,
    pkt('64,1090! 63,1108 57,1118 49,1142 42,1168 37,1196 34,1240! 100,1240! 100,1090!'),
    senk(c, { 1090: '#05060e', 1112: '#080a1c', 1125: '#070b22', 1160: '#03051a', 1200: '#040618', 1240: '#06081a' }),
    { blur: 2 },
  );
  fuell(c, pkt('54.6,1112.6! 57,1109 66,1107.6! 66,1122! 60,1118.6!'), verlauf(c, [58, 1108], [62, 1120], ['#33393f', '#2c323b', '#232a34']), {
    blur: 0.7,
  });
  strich(c, pkt('55,1115.4 58.6,1118.4 63,1121'), '#05070f', 1.4, { blur: 0.5 });
  strich(c, pkt('54.6,1116.8 58.4,1119.6 62.6,1122.2'), '#8f9298', 1.2, { blur: 0.5 });
  strich(c, pkt('57.6,1160 56.8,1172 57.4,1180'), '#2c3a4a', 1.8, { blur: 0.7, a: 0.8 });
  // Glassplitter: oberes Prisma, heller Bruch, dunkler Spalt, unteres Stueck
  const q = rng(9),
    facetten = (p, grund, n) => {
      fuell(c, eck(p), grund, { blur: 0.4 });
      drin(c, eck(p), () => {
        const [x0, x1] = [Math.min(...p.map((v) => v[0])), Math.max(...p.map((v) => v[0]))],
          [y0, y1] = [Math.min(...p.map((v) => v[1])), Math.max(...p.map((v) => v[1]))];
        for (let i = 0; i < n; i++) {
          const x = mix(x0, x1, q()),
            y = mix(y0, y1, q()),
            w = 0.6 + q() * 1.1,
            l = 0.9 + q() * 1.5;
          fuell(
            c,
            eck([
              [x, y - l],
              [x + w, y + l * 0.3],
              [x - w * 0.6, y + l * 0.7],
            ]),
            ['#f6f0f6', '#100e18', '#c4bcc8', '#6b6574', '#25222e'][i % 5],
            { blur: 0.35, a: 0.45 + q() * 0.5 },
          );
        }
      });
    };
  facetten(pkt('54,1180 58,1177.6 59.6,1190 60,1203 46.4,1201.4 50,1190'), senk(c, { 1178: '#5a5a64', 1190: '#77767e', 1202: '#8d8b92' }), 110);
  strich(c, pkt('54,1180.4 50.4,1189.6 46.6,1200.6'), '#d6d4d8', 1.3, { blur: 0.4, a: 0.9 });
  strich(c, pkt('57.8,1178.6 59,1190 59.6,1202'), '#c9c7ce', 1.2, { blur: 0.4, a: 0.8 });
  fuell(c, pkt('45,1203! 52,1201.6 60,1203! 60,1206.6! 52,1205.6 44.6,1206.8!'), '#b9b4c4', { blur: 0.5 });
  fuell(c, pkt('44,1207! 60,1206.6! 60.6,1210.6! 43,1211.4!'), '#120f1e', { blur: 0.6 });
  facetten(
    pkt('42,1212.6 48,1211.4 60,1210.4 61.6,1216.6 58,1217.6 52.6,1221 47,1218'),
    senk(c, { 1210: '#4c4b55', 1216: '#85838c', 1222: '#6b6973' }),
    44,
  );
  strich(c, pkt('42,1212.6! 46.6,1217.8 52.6,1221! 57.6,1217.4 61.6,1217!'), '#e4e2e6', 1.4, { blur: 0.4 });
  strich(c, pkt('42,1212.2 45,1211.4'), '#ffffff', 1.4, { blur: 0.4 });
  // dunkler Raum mit blauem Einsatz rechts des Kranzes
  fuell(c, pkt('100,1086! 133,1086! 133,1112 131.6,1120 131.6,1136 130.6,1146 131,1162! 100,1162!'), '#02030c', { blur: 0.8 });
  const kr = pkt('104,1118! 114,1116 122,1114.6 129.6,1115.6 130.6,1121 131,1135 130,1146 129.8,1162! 104,1162!');
  fuell(c, kr, senk(c, { 1115: '#0c1530', 1122: '#0a1a44', 1132: '#091a42', 1142: '#0a173c', 1152: '#0a1538', 1162: '#080f28' }), { blur: 0.6 });
  drin(c, kr, () => {
    const R = rng(4);
    // Bruchkanten laufen schraeg nach rechts oben und liegen weich uebereinander
    for (let i = 0; i < 70; i++) {
      const x = 108 + R() * 22,
        y = 1117 + R() * 42,
        l = 2.4 + R() * 4,
        f = R();
      strich(
        c,
        [
          [x - l / 2, y + 1.3],
          [x, y - 0.2 - R() * 0.8],
          [x + l / 2, y - 1],
        ],
        f < 0.35 ? '#1b3266' : f < 0.48 ? '#4e5f8c' : '#03071e',
        1 + R() * 1.3,
        { blur: 0.6, a: 0.3 + R() * 0.45 },
      );
    }
    for (const [x, y, w] of [
      [116, 1117, 2.4],
      [112, 1138, 2],
      [128, 1131, 1.8],
      [129, 1124, 1.4],
      [117, 1141, 2.6],
      [115, 1153, 3],
      [121, 1133, 2],
    ])
      strich(
        c,
        [
          [x - w, y + 1],
          [x + w, y - 0.8],
        ],
        '#7f90bc',
        1.6,
        { blur: 0.8, a: 0.6 },
      );
  });
};

// ---------- Bildschirm ----------
const schirm = (c) => {
  const r = pkt(
    '551.2,729.6 551.4,690 551.4,640 552,618 554,613.8 558.4,610.6 566,609.2 620,608.4 690,607.8 748,607.6 758,609.6 763.4,614 765,618.4 765,640 763.8,700 762.6,725 759.4,732 752,735.8 700,737.4 640,738.4 566,739.4 560,738 555.4,733.6',
  );
  // Lichtsaum rundum, darin die dunkle Kante
  strich(
    c,
    pkt('550.4,630 550.8,617 553,612.4 557.6,609 566,607.6 620,606.8 690,606.2 749,606 759,608 765,612.8 766.6,618 766.4,640'),
    '#ffffff',
    2,
    { blur: 0.7, a: 0.75 },
  );
  strich(c, pkt('765.6,662 765.4,700 764.2,726 760,734.4 752,737.6 700,739 688,739.4'), '#9ba0b4', 1.6, { blur: 0.6, a: 0.85 });
  fuell(c, r, '#1b2132');
  drin(c, r, () => {
    farbfeld(
      c,
      [550, 557, 562, 567, 580, 595, 610, 626, 645, 665, 685, 705, 730, 766],
      [607, 613, 617, 622, 628, 630.4, 633, 638, 648, 660, 672, 679, 687, 694, 700, 703.6, 706.4, 714, 725, 736],
      `
      404764 404764 404764 3f4768 3d4668 3b456a 3b456a 3b456a 3c4668 404864 3d4766 3b4568 364672 3a4e73
      404868 404e74 40507b 3d4e7b 3d4b79 3a4a78 384b79 3a4c76 3d4c74 3d4870 3a4a71 384978 364978 3a4e73
      3a3f58 404f78 435a92 3d5f98 3d5c94 3c5c94 3c5c96 3c5c95 3b5b94 3a5a92 385688 35558c 334e85 36507e
      3a3f58 3b4a7a 40609a 3b639b 396199 3a6098 385d95 365d95 375c94 385c94 3a598e 34568d 35538a 365087
      3a3f58 3c4a7b 416098 3d659d 3a639b 3a6197 3a5e93 385e93 3a5c92 3a5a8e 3c578c 36558b 334f82 334576
      3a3f58 3c4a7c 365388 30548c 2c548e 2a5088 2c4e82 304f80 325084 304c7e 2e487c 294a78 223c6a 263c68
      3c4260 3a4c7d 2c467e 244880 204a83 1a447f 1e406f 233d68 273f69 273e68 223864 1c335e 17325c 1d315d
      3e4462 465680 304b81 244b83 1f4d83 1a4a83 1f4373 263e69 2d436c 2b406b 283c67 1f365f 19325a 1c315a
      4a5070 6a78a0 495d92 2a5892 1c5a94 18548e 1c4a80 30416e 3a456e 3c4570 34416c 26395f 1a315a 1b3058
      363c58 414a7a 334886 24528f 1c5a94 18548e 1c4a80 2f3e68 454a70 46486e 394262 25345c 172e56 182e55
      343a50 3a486e 35467c 2a5080 1c5a94 18548e 1c4a80 1e3c6b 243c70 243a6c 1d3058 182e59 142c54 182b4f
      30343e 404d6a 3e4e78 34507c 1c5a94 18548e 1c4a80 1c3d70 1a4180 1a4480 193668 162b58 132a53 1a2b50
      2e3036 474f60 4a5575 405a7c 1c4f88 184c84 1a427a 1d3c74 1a3b7c 17397a 162f58 162e56 112852 15264a
      2c2e34 41485d 525e7b 4a5a7b 3a4b71 2c4066 213c61 1f3662 1d3566 1b3365 172f58 162e54 132a54 182a4e
      2a2c34 373c4a 5c6982 52617e 405072 334263 263c61 21385f 1d355e 1a325c 172e58 172e56 142b57 192a51
      262a32 363846 626e88 5a6884 475677 38496a 2a3e65 233b61 1e355f 1b345d 1a315d 1b335e 17305c 1b2d56
      242830 343744 6c7890 66718c 50607e 3f5174 324873 2d4270 26406c 24406a 233c69 233a69 24426a 253d62
      20242c 2e3239 80859e 767e9a 5e6b88 455c83 3b4f7a 384a7a 2c4776 2e4670 284470 2f436d 27496e 284464
      1c2028 2c3038 8d97a7 8590a2 6a7594 446084 3b537b 354e7d 2b4a72 2d4470 284370 26446b 26466d 264262
      1a1e26 292d38 929cac 8790a4 687190 476180 3d5479 374b77 30476e 2d446c 2c4366 274164 2c4066 253c5a`,
    );
    // dunkler Rand um das Cover, dahinter leicht violetter Dunst
    fuell(c, rechteck(566.4, 637.6, 621.6, 691.6), '#0c4486', { blur: 2, a: 0.8 });
    fleck(c, 623.4, 656, 3, 14, '#4a4a80', 0.45);
    fleck(c, 562, 662, 4, 18, '#46448a', 0.5);
    // Schmutzige Streifen in der hellen Spiegelung links unten
    strich(c, pkt('571,726 571,734'), '#6f7488', 3, { blur: 1.4, a: 0.6 });
    strich(c, pkt('564.5,694 564,708'), '#8088a0', 3, { blur: 1.6, a: 0.4 });
    fleck(c, 690, 714, 12, 5, '#33437c', 0.5);
    fleck(c, 702, 728, 10, 5, '#28507a', 0.5);
    // dunkle Innenkante links und unten
    fuell(
      c,
      pkt('548,655! 553.4,655 555,672 557,686 558.8,700 559,733.4! 600,734.6 680,734.6 740,733.4 766,731! 766,745! 545,745!'),
      verlauf(c, [552, 730], [566, 739], ['#2b2d3a', '#2f3340', '#1c2630', '#2a3642', '#242d38']),
      { blur: 0.6 },
    );
    strich(c, pkt('559.6,703 560,720 560,733.6'), senk(c, { 700: 'rgba(170,184,190,0)', 712: '#aab6bc', 734: '#c4cccc' }), 1.1, {
      blur: 0.45,
      a: 0.7,
    });
    strich(c, pkt('560,733 575,733.4 600,733.6'), waag(c, { 559: '#d0d8d8', 580: '#8a98a4', 600: 'rgba(90,110,130,0)' }), 1.4, { blur: 0.5 });
    strich(c, pkt('553.6,655 553.4,690 553.4,729 556,733 560,736.4'), '#0a0c18', 1.7, { blur: 0.5, a: 0.9 });
    strich(
      c,
      pkt('558,738 600,738 640,737.4 700,736.6 751,734.8 758,731.6 761.4,725 762.8,700 764,664'),
      waag(c, { 558: '#1c2832', 640: '#0c161e', 690: '#040a16', 765: '#0c1226' }),
      1.7,
      { blur: 0.5, a: 0.9 },
    );
    strich(
      c,
      pkt('553.4,640 553.4,620 555,615 559,611.8 566,610.2 620,609.4 690,608.6 748,608.6 757.6,610.6 762.4,614.6 764,619 764,662'),
      waag(c, { 552: '#141c30', 566: '#141a2c', 584: '#2c3248', 660: '#3c4258', 740: '#30385a', 758: '#0c1424', 765: '#3a4470' }),
      1.8,
      { blur: 0.5, a: 0.9 },
    );
  });
  // helle Kante links; der Lichtpunkt sitzt auf der Biegung
  strich(
    c,
    pkt('551.6,619 551.4,640 551.2,690 551.4,729.6 554.4,734 558.4,737.4'),
    senk(c, { 618: 'rgba(230,234,246,.2)', 634: '#dfe3ee', 660: '#c0c4d2', 700: '#e4e6f2', 738: '#c4ccd4' }),
    1.5,
    { blur: 0.4 },
  );
  // schmaler Lichtstreif am Rahmen; der Lichtstern darauf ist eine eigene Ebene
  strich(
    c,
    pkt('554.2,640 554.4,645 554.4,652 554.2,658'),
    senk(c, { 640: 'rgba(200,205,235,.1)', 644: '#cfd2ee', 648: '#eef0ff', 653: '#d5d6ee', 658: 'rgba(170,175,205,.1)' }),
    1.7,
    {
      blur: 0.45,
    },
  );
  strich(c, pkt('553.8,655 553.6,668 554,680'), '#8f9cae', 1.2, { blur: 0.7, a: 0.7 });
  // Lichtkanten unter dem Rahmen
  strich(
    c,
    pkt('640,739.8 652,739.3 664,739.5 680,739.2'),
    waag(c, { 638: 'rgba(110,116,120,0)', 652: '#666c74', 666: '#5a6068', 682: 'rgba(90,96,104,0)' }),
    1.3,
    { blur: 0.45 },
  );
  strich(c, pkt('694,738.6 715,739 740,738.6'), waag(c, { 692: 'rgba(170,176,186,0)', 700: '#9aa0aa', 740: '#b4bac6' }), 1.4, { blur: 0.45 });
  // Cover mit heller, unscharfer Kante
  const cv = eck(pkt('568.6,639.6 618.8,639.4 618.6,689.4 568.4,689.8'));
  fuell(c, cv, verlauf(c, [570, 642], [617, 688], ['#78f4ff', '#62e2fd', '#4acafc', '#2ea8fb', '#1f8ff4']), { blur: 0.4 });
  drin(c, cv, () => {
    strich(c, cv, '#7cc4f2', 2.4, { zu: true, blur: 0.8, a: 0.75 });
    strich(c, pkt('568,641 594,641'), '#50d4f4', 1.4, { blur: 0.6, a: 0.7 });
  });
  // Schrift: aufgequollen und verwaschen, dunkler Hof darum
  const T = (t, x, y, h, br, { s = 1.6, hof = 0.75, ...o } = {}) => {
    schrift(c, t, x, y, h, { br, f: '#061026', blur: 0.9, fett: 2.4, a: hof, dreh: -0.008, ...o });
    grob(
      c,
      [Math.round(x - br / 2 - 4), Math.round(y - h / 2 - 4), Math.round(br + 9), Math.round(h + 10)],
      (k) => schrift(k, t, x, y, h, { br, f: '#ffffff', fett: 0.5, dreh: -0.008, ...o }),
      s,
    );
  };
  T('FM 101.3', 661.6, 621.5, 7.8, 38.8);
  T('Morning Drive', 667.8, 651.6, 9.4, 81.2, { w: 900, hof: 0.6 });
  T('101.3 The Road', 658.4, 667.2, 7, 62.2);
  // Fortschritt
  strich(c, pkt('632,681 672,680.6'), '#12469a', 13, { blur: 4, a: 0.7 });
  strich(c, pkt('626,682.6 675,682 748,680.8'), '#072a66', 4.8, { blur: 0.8, a: 0.6 });
  strich(c, pkt('674,682.2 710,681.5 747.6,680.9'), '#a3b2de', 1.7, { blur: 0.45 });
  strich(c, pkt('627.8,682.9 652,682.7 673.4,682.3'), waag(c, { 627: '#e4f8ff', 640: '#d4fcff', 660: '#ccf6fa', 674: '#d8f4ff' }), 2.6, {
    blur: 0.45,
  });
  for (const [t, x, y, b] of [
    ['HOME', 579.6, 720.4, 24.2],
    ['AUDIO', 619.8, 719.8, 25.6],
    ['MAP', 660.4, 719.2, 17.6],
    ['PHONE', 700.6, 718.6, 27.6],
    ['APPS', 740.4, 718, 21],
  ])
    T(t, x + 0.6, y + 0.4, 6.3, b);
};

// Glanz in Faeden: kurze, unterschiedlich helle Striche laengs eines Zuges
function faeden(c, R, zug, n, streu, f, { w = 1.2, a = 0.5, lang = 6, blur = 0.45 } = {}) {
  for (let i = 0; i < n; i++) {
    const u = R() * (zug.length - 1),
      j = Math.min(zug.length - 2, Math.floor(u)),
      [p, q] = [zug[j], zug[j + 1]],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
      s = (R() - 0.5) * 2 * streu,
      x = mix(p[0], q[0], u - j) - e[1] * s,
      y = mix(p[1], q[1], u - j) + e[0] * s,
      m = lang * (0.4 + R());
    strich(
      c,
      [
        [x, y],
        [x + e[0] * m, y + e[1] * m],
      ],
      f,
      w * (0.5 + R()),
      { blur, a: a * (0.3 + 0.7 * R()) },
    );
  }
}
// ---------- Instrumente ----------
// geschlossene Kurve um (x,y) mit gemessenen Halbmessern in gleichen Winkelschritten
function rundum(c, x, y, r, d = 0) {
  const n = r.length,
    R = (a) => {
      const u = (((a / TAU) % 1) + 1) * n,
        i = Math.floor(u),
        t = u - i,
        [p, q, s, w] = [-1, 0, 1, 2].map((k) => r[(i + k + n) % n]);
      return q + 0.5 * t * (s - p + t * (2 * p - 5 * q + 4 * s - w + t * (3 * (q - s) + w - p)));
    };
  c.beginPath();
  for (let i = 0; i <= 180; i++) {
    const a = (i / 180) * TAU,
      l = R(a) + d;
    c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
  }
  c.closePath();
}
// Leuchtring: helle Innenlinie, Glasband, zwei Aussenlinien, Auslauf; Farben je 30 Grad gemessen
function leuchtring(c, x, y, { innen, mitte, r1, r2, zwischen, l1, l2, aussen }) {
  const kegel = (f) => {
    const g = c.createConicGradient(0, x, y);
    [...f, f[0]].forEach((q, k) => g.addColorStop(k / f.length, '#' + q));
    return g;
  };
  const ring = (r, d, w, f, b, a = 1) =>
    mitBlur(c, b, () => {
      c.globalAlpha *= a;
      rundum(c, x, y, r, d);
      c.strokeStyle = f;
      c.lineWidth = w;
      c.stroke();
    });
  ring(r2, 1.4, 3.4, kegel(aussen), 1, 0.85);
  ring(mitte, 0.2, 4.2, kegel(zwischen), 0.4);
  ring(r2, 0, 1.6, kegel(l2), 0.4);
  ring(r1, 0, 1.5, kegel(l1), 0.35);
  ring(innen, 1.75, 1, '#0a2c5a', 0.4, 0.7);
  ring(innen, 0, 3, '#3f86b8', 0.6, 0.6);
  ring(innen, 0, 1.9, '#a6e2f4', 0.35);
  ring(innen, 0, 1, '#ddfaff', 0.25);
}
// Zifferblatt: Farben je 30 Grad (Zeilen) und Halbmesser (Spalten), weich ineinander
function zifferblatt(c, x, y, R, radien, tab) {
  const s = 1.5,
    n = Math.ceil(2 * R * s),
    k = document.createElement('canvas');
  k.width = k.height = n;
  const d = k.getContext('2d'),
    im = d.createImageData(n, n),
    W = tab.length,
    M = radien.length;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / s - R,
        v = (j + 0.5) / s - R,
        l = Math.hypot(u, v),
        w = ((Math.atan2(v, u) / TAU + 1) % 1) * W,
        a = Math.floor(w) % W,
        t = w - Math.floor(w);
      let m = 0;
      while (m < M - 2 && l > radien[m + 1]) m++;
      const q = Math.min(1, Math.max(0, (l - radien[m]) / (radien[m + 1] - radien[m])));
      for (let z = 0; z < 3; z++)
        im.data[(j * n + i) * 4 + z] = mix(mix(tab[a][m][z], tab[(a + 1) % W][m][z], t), mix(tab[a][m + 1][z], tab[(a + 1) % W][m + 1][z], t), q);
      im.data[(j * n + i) * 4 + 3] = 255;
    }
  d.putImageData(im, 0, 0);
  c.save();
  c.beginPath();
  c.arc(x, y, R, 0, TAU);
  c.clip();
  c.imageSmoothingQuality = 'high';
  c.drawImage(k, x - R, y - R, 2 * R, 2 * R);
  c.restore();
}
// Kleines wie im Video: in geringer Aufloesung gezeichnet und weich vergroessert (Schrift verlaeuft, wird aber nicht duenn)
function grob(c, [x, y, w, h], malen, s = 1.15) {
  const k = leinwand([x, y, w, h], s, malen);
  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.drawImage(k, x, y, k.width / s, k.height / s);
  c.restore();
}
const W = (g) => (g * Math.PI) / 180;
// Skalenstriche an gemessenen Winkeln: [Grad, ab Halbmesser, bis Halbmesser, Breite]
function striche(c, x, y, L, f) {
  for (const [g, r0, r1, w] of L) {
    const a = W(g),
      p = [r0, r1].map((r) => [x + Math.cos(a) * r, y + Math.sin(a) * r]);
    strich(c, p, '#07101f', w + 1.6, { blur: 0.7, a: 0.45, kappe: 'butt' });
    strich(c, p, verlauf(c, p[1], p[0], ['#fffaff', '#fbf8ff', '#e4f2fc']), w, { blur: 0.36, kappe: 'butt' });
  }
}
function nadel(c, x0, y0, x1, y1, w0, w1, schein) {
  const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2,
    an = (u) => [mix(x0, x1, u), mix(y0, y1, u)],
    q = (u, w, s) => [an(u)[0] + (Math.cos(a) * w * s) / 2, an(u)[1] + (Math.sin(a) * w * s) / 2, 1],
    keil = (e, bis = 1) => [q(0, w0 + e, 1), q(bis, mix(w0, w1, bis) + e, 1), q(bis, mix(w0, w1, bis) + e, -1), q(0, w0 + e, -1)];
  strich(c, [an(-0.05), an(0.72)], schein, 13, { blur: 4.4, a: 0.55 });
  strich(c, [an(0), an(0.92)], '#8e3020', w0 + 2.6, { blur: 1.5, a: 0.75 });
  fuell(c, keil(1.3, 0.97), '#d8752c', { blur: 0.6, a: 0.9 });
  fuell(c, keil(-0.5), verlauf(c, [x0, y0], [x1, y1], ['#ffd27c', '#ffdd8e', '#ffe39c', '#ffecb4', '#ffe9cc', '#fbe0d6']), { blur: 0.35 });
  // Lichtgrat auf der einen, dunklere Flanke auf der anderen Seite
  strich(
    c,
    [q(0.03, w0 - 0.4, 1), q(0.8, w1 + 0.6, 1)].map(([u, v]) => [u, v]),
    '#f0a24c',
    0.9,
    { blur: 0.4, a: 0.55 },
  );
}
function nabeRing(c, x, y, r, r2) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fillStyle = verlauf(c, [x - r, y - r * 0.6], [x + r, y + r * 0.6], ['#46307a', '#3a2966', '#262248', '#1c2140', '#2a2c4c']);
  c.fill();
  // Glanzbogen im Inneren rechts
  mitBlur(c, 0.5, () => {
    c.strokeStyle = '#8f93b4';
    c.lineWidth = 1.1;
    c.globalAlpha *= 0.7;
    c.beginPath();
    c.arc(x, y, r - 2.9, -1.25, 0.95);
    c.stroke();
  });
  mitBlur(c, 0.35, () => {
    const g = c.createConicGradient(0, x, y);
    [
      [0, '#fbf8ff'],
      [0.12, '#fffaff'],
      [0.25, '#d9d0ea'],
      [0.36, '#b3a3d2'],
      [0.46, '#b592c0'],
      [0.55, '#a99ace'],
      [0.68, '#cfd0ee'],
      [0.8, '#f6f5ff'],
      [1, '#fbf8ff'],
    ].forEach(([k, f]) => g.addColorStop(k, f));
    c.strokeStyle = g;
    c.lineWidth = r2 ?? 1.7;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.stroke();
  });
}
// Sitz-/Airbagfigur (Warnsymbol) als Strichfigur
function figur(c, x, y, h, f, ball) {
  c.save();
  c.translate(x, y);
  c.scale(h / 12, h / 12);
  c.strokeStyle = c.fillStyle = f;
  c.lineWidth = 2.3;
  c.beginPath();
  c.arc(-0.6, -4.9, 1.5, 0, TAU);
  c.fill();
  c.beginPath();
  if (ball) {
    c.moveTo(-0.8, -3.6);
    c.lineTo(-2.2, 1.4);
    c.lineTo(-3.8, 5.4);
    c.moveTo(-1, -1);
    c.lineTo(1, 1.6);
    c.lineTo(1, 5.2);
    c.stroke();
    c.beginPath();
    c.arc(4.4, -1, 2.6, 0, TAU);
    c.fill();
    c.beginPath();
    c.moveTo(1, 1.2);
    c.lineTo(3.6, 0.6);
  } else {
    c.moveTo(-0.6, -4);
    c.lineTo(-3, 0.2);
    c.lineTo(-2.6, 5.6);
    c.moveTo(-0.4, -2.6);
    c.lineTo(3, 1.4);
    c.lineTo(3.8, 5.6);
    c.moveTo(-2.4, 0);
    c.lineTo(3, 4.4);
    c.moveTo(0, -1);
    c.lineTo(0.6, 3);
  }
  c.stroke();
  c.restore();
}
const RAHMEN_AUSSEN = pkt(
  `112.9,851 112.6,815 113,785.1 115.2,772.5 118.6,763.6 126.7,751.9 140.8,741.4 161.6,732.9 183.2,728.1 212.8,724.9 256.7,722.3 300,721.1 330.1,720.3 358.7,719.1 402.7,719 431.8,720.2 453.5,723.4 471.9,729.1 486.2,740.2 494.4,752 498.9,764.3 501.5,785.1 503.5,812.1 505.5,839.4 506.1,861.2 504,880 499.4,889.4 490,898.6 475,904.8 460,907.4 432,909 400,910 300,917 203.8,920.6 184,921.4 164,920.4 147,915.6 133.6,907.4 122.4,896 115.4,879`,
);
// Rahmen im Querschnitt gemessen: aussen, innen, Farben von aussen nach innen (Lagen RAHMEN_QUER)
const RAHMEN_QUER = [0, 0.07, 0.15, 0.25, 0.4, 0.58, 0.76, 0.9, 1];
const RAHMEN = stationen(`
  112.6,830 134.8,830 0d1426 171f34 1e2434 282e3c 363745 3b3f4a 474b54 273040 1b2536
  112.8,800 134.8,800 070d20 161d32 1e2438 272b3e 343646 3c3f4b 4a4954 34363f 1b202c
  113.6,783 135,782 111324 171828 1c1e2e 282b39 333542 3b3e4b 414452 252934 1a1d2a
  115.2,776.5 135.6,776.5 0b0f1c 10141f 20242f 41454f 4a4f5b 474b56 2f333e 1c212c 161a26
  115.9,770.4 137.4,771 141924 070b17 1d222d 4b4f5a 555a65 434753 272b37 191e29 161a26
  119,763 141,765.5 121724 050818 161c2b 393c4b 414452 404451 212531 181d2b 1b212e
  126.7,751.9 147,760 0b1024 0f1528 161d2f 1f2637 29313e 38404b 1b232e 08101d 131b28
  140.8,741.4 153,757 1d2435 1f2735 1f2634 1f2733 222a33 2a3338 1d2228 030a11 0c141f
  161.6,732.9 165,755.5 191e35 495062 293042 131b27 242c36 2f373d 1e2529 03070c 01030b
  183.2,728.1 184,754.8 131630 5e647a 363d4e 101826 283038 323b42 2a3236 03060a 000206
  212.8,724.9 213,754 0c112a 656c82 383d50 101723 2b313a 3e4650 2d313a 060611 07080f
  256.7,722.3 257,752.6 02061d 808598 4a495b 191f2b 2d2f36 4c4d56 353841 080b16 040511
  300,721.1 300,751.2 050821 878da0 3d3e51 1b1e2c 2e3138 504f57 3b3d46 080611 0e0a14
  358.7,719.1 359,749.4 0c1329 83899f 51546a 1d2231 30333e 565863 41414c 0c0a16 1a1925
  402.7,719 403,748 0a0f27 888d9f 41475b 292c39 32333f 4e4c58 404049 090914 0e0f1a
  431.8,720.2 430,747 121224 888596 5f5b6c 2f2c3b 35333f 3e3d45 414045 111117 070812
  453.5,723.4 447,746.4 0a091a 93919f 686474 302d3a 312e3a 36353b 3f3f44 0c0e15 13131d
  471.9,729.1 459,747 161324 7a7786 787585 383543 2e2c37 2d2b36 30303a 040610 161722
  486.2,740.2 470,750 1b1a2e 5c5c70 656777 3a3a4b 353545 2f2e3d 373847 232231 161725
  494.4,752 476,757 110f24 3a354d 676377 4b4859 3b3748 383546 444252 1b1c2a 0c0b1b
  498.9,764.3 479,766 1b1826 45404f 575161 575261 524c5b 464354 424151 201f2e 0c0e1d
  501.5,785.1 480.5,786 1c1c28 575763 52515d 55545f 53535b 4f4f56 46434c 211d2b 141522
  503.5,812.1 482.5,813 1c1b29 585563 595766 585664 565561 53535b 4a4c55 252835 0c1226
  505.5,839.4 486,840 20222f 504f5d 575865 575965 555863 535861 565761 3a3743 262433
  506.1,861.2 485.5,861 20222f 4f5160 4e505f 505260 51535f 50525f 434451 191928 151325
  504,880 482.5,873 1c1a29 383644 403e4a 474552 4a4955 4d4a57 4b4857 3b3849 1c1a2a
  499.4,889.4 478,880 1a1626 32313e 35333f 413e4c 4c4756 504a5a 4f485a 4a4356 1f1c30
  490,898.6 471,884.6 0c0a1a 171626 312f3f 3e3c4c 494556 504a5b 504b5c 4a4558 201d32
  475,904.8 463,886 070616 202031 2e2e3e 353646 434252 4d4c5c 524f5f 494456 231f33
  460,907.4 455,886.2 060514 1f1d2d 2d2c3c 343444 3f3f4e 4b4a58 53515f 464553 241f34
  432,909 430,887 080816 171828 2b2b39 353444 403e4e 484655 57535f 47404d 1c1828
  400,910 400,888.2 080816 171828 2b2b39 353444 403e4e 484655 544f5f 453e4e 1c1828
  300,917 300,893.6 040512 0d111f 1f2230 2a2c3c 373848 403f50 474554 3c3846 1c1826
  203.8,920.6 203,896.4 00020e 030914 171e29 232735 2f3241 393b4c 3e3f4e 33333d 16161f
  184,921.4 184,897 00000c 080c1b 1a1d2c 252736 2e303f 383a49 3c3e4d 333343 131420
  164,920.4 166,897.4 04081a 151e2a 1b2532 242b39 2e3643 363d4b 3b404c 282b39 090e1b
  147,915.6 155,895.6 0a1020 1a2530 212b37 29333e 323c48 3b4550 3e4753 0c1622 06101c
  133.6,907.4 146,890 101724 262c39 2b2f3e 2d3543 323c49 434d59 434d5a 111c27 111c26
  122.4,896 140,882 121624 272b38 292f3c 2c3340 313b47 444e59 3a4550 151d29 131b27
  115.4,879 137,872 0e1520 1c2433 252d3d 2f3545 373a48 414450 3f424e 282736 0b0b1d
  113,860 135.5,860 0e1924 19232e 212937 282f3d 363946 3e3f4b 474953 242530 1f232f
  112.6,830 134.8,830 0d1426 171f34 1e2434 282e3c 363745 3b3f4a 474b54 273040 1b2536`);
const DREHZAHL = {
  innen: [
    58.6, 58.4, 58.2, 58.1, 57.9, 58.3, 58.6, 59, 59.7, 60.2, 60.5, 60.8, 60.1, 59.6, 59.3, 58.9, 58.5, 58.2, 58, 57.9, 58, 58.3, 58.5, 58.8, 59.1,
    59.3, 59.5, 59.5, 59.3, 59,
  ],
  mitte: [60.4, 59.7, 59.8, 61.2, 62, 61, 60.4, 59.7, 59.7, 60.4, 61.4, 61.4],
  r1: [62, 61, 61.2, 62.7, 63, 62.3, 61.9, 61.3, 61.3, 61.7, 62.2, 63.4],
  r2: [64.4, 64.3, 64.6, 64.8, 64.6, 64.8, 64.4, 63.7, 63.4, 64, 64.2, 64.9],
  zwischen: ['6c6bb1', '6962a3', '2c5f9a', '3a7cb0', '76a8dc', '6698d0', '3a639d', '123468', '10286a', '14306a', '20517b', '3b679d'],
  l1: ['b7a4e1', 'a49fdc', '6a9acb', '4f84bc', '6fa2d8', 'a3d0f8', '97cbf3', '69a5eb', '6398d5', '5882d2', '4d7ba8', 'aed2f3'],
  l2: ['4b2c59', '3a2850', '123058', '1c3f6d', '4878a8', '4a6ba1', '4062a0', '3564ac', '5880bb', '7692cf', 'bce4f9', '85a1c7'],
  aussen: ['3a2140', '321733', '151c38', '0c1b37', '0f305b', '20345e', '10203d', '000e3b', '000e38', '000126', '020c29', '111c3a'],
};
const TACHO = {
  innen: [
    56.4, 56.8, 57.2, 57.5, 58.1, 58.1, 58.1, 58.4, 58.3, 57.9, 57.8, 57.5, 57.3, 57.3, 57.3, 57.4, 57.8, 58, 58.6, 58, 57.9, 57.9, 57.7, 57.4, 57.1,
    56.7, 56.5, 56.2, 56.2, 56.3,
  ],
  mitte: [59.2, 59.6, 59.8, 60, 59.6, 59.4, 59.4, 60.2, 60.4, 59.8, 59.4, 58.8],
  r1: [61.6, 62, 61.3, 61, 61, 61, 61, 62.1, 62.8, 62.4, 61.8, 61.5],
  r2: [63, 63.4, 63, 62.8, 63, 63, 63, 63.6, 64, 63.8, 63.4, 63.2],
  zwischen: ['4a6c9a', '6a8eb0', '5382b6', '6a9aca', '6a7c98', '3d577d', '4a6ea4', '8aa4be', '3a709d', '12305c', '1c3c68', '24507e'],
  l1: ['b2cbd8', 'd7effa', '84adde', '5d7caf', '4b5d78', '36496b', '4f6ea3', 'afc1d7', '99c1e5', '9ec3ef', 'b8d9f6', 'a1c5de'],
  l2: ['3a5270', '6a7b94', '2f4878', '1a3560', '2f3d55', '222c4b', '2f4470', '5e6e87', '6f97c0', '5a7ba8', '4a6890', '34527a'],
  aussen: ['1a2838', '2a3a50', '17264f', '0d1539', '2b3348', '21263e', '2a3350', '3c465b', '051538', '020b28', '071a38', '0a1c34'],
};
const instrumente = (c) => {
  const a = RAHMEN_AUSSEN;
  strich(c, [...a.slice(26), ...a.slice(0, 24)], '#04060f', 2.4, {});
  fuell(c, a, '#30333f');
  drin(c, a, () => {
    band(c, RAHMEN, RAHMEN_QUER, { teil: 6, quer: 40 });
    // Glanzkante oben als feiner Strich, davor die dunkle Randlinie
    strich(
      c,
      a.slice(6, 19).map(([x, y]) => [x + 0.2, y + 2.7]),
      waag(c, {
        138: 'rgba(120,130,160,0)',
        175: '#70768e',
        230: '#8c90a4',
        300: '#9a9fb0',
        380: '#9599ac',
        440: '#a09dac',
        475: '#8f8b9c',
        490: 'rgba(120,116,136,.2)',
      }),
      1.5,
      { blur: 0.45, a: 0.8 },
    );
    // kurzer Glanz an der linken oberen Ecke
    strich(c, pkt('121.6,776 123,770 126,764'), '#737a86', 5, { blur: 1.8, a: 0.4 });
    fuell(c, pkt('118,777.4 129,777.4 129,780 118,780'), '#20242e', { blur: 0.7, a: 0.5 });
    // unterer Glanz am linken Bogen
    strich(c, pkt('136,882 140,888 146,893.6'), '#66707a', 2, { blur: 0.9, a: 0.5 });
  });
  strich(c, a.slice(2, 19), '#080a1e', 2.2, { blur: 0.3 });
  strich(c, a.slice(18, 24), '#0b0a18', 1.7, { blur: 0.4 });
  strich(c, a.slice(23, 27), '#343648', 1.5, { blur: 0.5 });
  strich(c, a.slice(26, 31), '#1a1a28', 1.5, { blur: 0.6 });
  strich(c, [...a.slice(30), ...a.slice(0, 3)], '#060b1a', 1.8, { blur: 0.4 });
  // Glasflaeche
  const in_ = pkt(
    `135.6,858 135.4,820 135.4,782 138.1,769 145,760.4 155,756.4 185,754.8 260,752.6 340,750.2 400,748 440,746.8 457,747.6 466,750.4 473.6,757.2 477.6,770 480.4,805.1 485.6,840 485,862 481.4,874 472,882.6 456,885.8 420,887.4 380,889 290,894 199.9,896 165.1,897 153.6,894.5 143,886 137,874`,
  );
  strich(c, in_, '#04050c', 3, { zu: true, blur: 1.1, a: 0.85 });
  fuell(
    c,
    in_,
    waag(c, { 136: '#0a121f', 170: '#0a121f', 240: '#14182a', 270: '#150f22', 330: '#17182a', 380: '#1a1b2c', 440: '#101728', 485: '#1a1f34' }),
  );
  drin(c, in_, () => {
    // unten rechts und in den Ecken heller, um die Anzeigen violett
    fleck(c, 262, 872, 34, 34, '#421a34', 0.9);
    fleck(c, 285, 868, 30, 14, '#271e35', 0.8);
    fleck(c, 372, 882, 50, 18, '#22243a', 0.9);
    fleck(c, 300, 890, 70, 7, '#080718', 0.8);
    fleck(c, 150, 886, 24, 16, '#18212e', 0.9);
    fleck(c, 466, 872, 24, 20, '#2c2438', 0.8);
    fleck(c, 306, 768, 40, 16, '#3a0614', 0.7);
    strich(c, pkt('136,784 137.4,772 143,763.6 152,758.4 160,757'), '#2e323c', 2.4, { blur: 1.1, a: 0.8 });
    strich(c, pkt('458,748.6 466,751.4 473,758 476.8,768'), '#1c1a28', 2.2, { blur: 0.8 });
    strich(c, pkt('452,744 458,745.8 466,747.6'), '#02030a', 2.2, { blur: 0.6 });
  });
  // Lichtlinien am Glasrand
  const oL = pkt('156.6,756.9 230,754.9 330,751.7 400,749.4 456,747.7');
  strich(
    c,
    oL.map(([x, y]) => [x, y + 1.9]),
    '#02030a',
    1.8,
    { blur: 0.5, a: 0.8 },
  );
  strich(
    c,
    oL,
    waag(c, {
      156: 'rgba(110,112,120,0)',
      176: '#7f7f88',
      230: '#9e9ca4',
      330: '#a8a3aa',
      420: '#8e9094',
      446: '#83848c',
      457: 'rgba(120,120,128,0)',
    }),
    1.5,
    {
      blur: 0.3,
      kappe: 'butt',
    },
  );
  strich(c, pkt('134.2,780 134,810 133.8,870'), '#03060e', 1.8, { blur: 0.5, a: 0.8 });
  strich(
    c,
    pkt('136.4,774 136.1,800 136,830 135.8,874'),
    senk(c, {
      774: 'rgba(110,116,130,0)',
      781: '#6d7484',
      790: '#a4adbd',
      806: '#8f9bae',
      822: '#4d5a6c',
      845: '#1d2a3a',
      861: '#5a6478',
      868: '#8d96aa',
      875: 'rgba(80,90,110,0)',
    }),
    1.5,
    { blur: 0.35, kappe: 'butt' },
  );
  strich(c, pkt('479.4,764 481,784 482.6,800'), '#05060e', 1.8, { blur: 0.6, a: 0.8 });
  strich(c, pkt('476.6,765 478,782 479.4,797'), senk(c, { 765: 'rgba(120,118,130,.1)', 772: '#a9a4b0', 784: '#c8c5d0', 797: '#7787a8' }), 1.5, {
    blur: 0.35,
  });
  strich(c, pkt('482.4,842 483.6,856 483,868'), '#5c5a6c', 1.3, { blur: 0.5, a: 0.8 });

  // Drehzahlmesser
  const X = 199.4,
    Y = 825.8;
  zifferblatt(
    c,
    X,
    Y,
    60,
    [16, 25, 33, 41, 48, 54],
    farben(`332b50 3a2a4c 46233c 4a1430 4c1030 501434
    302a52 3e264c 521a34 4c1230 401434 341a3a
    332550 481b3c 451232 2d1c37 22213c 1b2446
    50304d 65323c 3f2b46 211d38 1a1e38 143158
    4e274e 402846 30243a 23223a 1e233d 1b2d50
    6b2d4e 603251 623650 5d3144 4b2836 38304a
    76314e 5b2e4e 503250 3d2d44 2d243e 263050
    3e355f 333050 303151 292946 20203b 142a4a
    232351 242a46 262a41 1e1e31 14192e 0a2446
    181c3f 262d4c 252840 202236 161a32 12264a
    2c2d4d 232a4a 2a2e4a 26293c 1d2338 182c4c
    383356 343155 393656 352c48 302c46 2c3050`),
  );
  c.save();
  c.beginPath();
  c.arc(X, Y, 59, 0, TAU);
  c.clip();
  // roter Bereich: Keil mit Verlauf nach innen, aussen das helle Band
  const keil = [];
  for (let i = 0; i <= 14; i++) keil.push([X + Math.cos(W(-27 + i * 4.6)) * 60, Y + Math.sin(W(-27 + i * 4.6)) * 60]);
  const rg = c.createRadialGradient(X, Y, 27, X, Y, 57);
  for (const [r, f] of [
    [27, '#5a163200'],
    [32, '#5a183870'],
    [37, '#62143ac8'],
    [41, '#640c32'],
    [44, '#6e0c34'],
    [47, '#840c38'],
    [50, '#8c1030'],
    [57, '#8c1430'],
  ])
    rg.addColorStop((r - 27) / 30, f);
  fuell(c, [...keil.map(([x, y]) => [x, y, 1]), [X + 18, Y + 22, 1], [X + 22, Y - 6, 1]], rg, { blur: 1.4 });
  const bogen = (r, w, f, b, al = 1, v = -21, z = 40.4) =>
    mitBlur(c, b, () => {
      c.globalAlpha *= al;
      c.lineCap = 'butt';
      c.beginPath();
      c.arc(X, Y, r, W(v), W(z));
      c.strokeStyle = f;
      c.lineWidth = w;
      c.stroke();
    });
  bogen(50.6, 1.6, '#820a1e', 0.6, 0.8);
  bogen(54, 4.4, '#fb9aaa', 0.45);
  bogen(55.4, 1.5, '#ffb9ca', 0.4, 0.8);
  c.restore();
  const Z = (t, x, y, h = 9.6, o = {}) => {
    schrift(c, t, x, y, h, { ...o, f: '#080a18', blur: 0.8, fett: 1.8, a: 0.6 });
    schrift(c, t, x, y, h, { f: '#ffffff', blur: 0.28, fett: 0.4, ...o });
  };
  for (const [t, x, y, o] of [
    ['0', 170.4, 851],
    ['2', 164.8, 810.5],
    ['3', 178.9, 793.6],
    ['4', 199.6, 786.8],
    ['5', 220, 792.2],
    ['6', 234.2, 807.8],
    ['7', 237.6, 828.7, { f: '#ff9ab4', w: 700, br: 5.8, fett: 0, blur: 0.36 }],
    ['8', 229.4, 848.8, { f: '#ff9cae', w: 700, fett: 0.1 }],
  ])
    Z(t, x, y, 9.5, o);
  striche(
    c,
    X,
    Y,
    [138.75, 154.75, 170.75, 187.1, 203.5, 220.25, 236.75, 253.4, 269.75, 285.5, 301.4, 317, 332.75].map((g, i) =>
      i % 2 ? [g, i < 4 ? 59 : 58, 52.4, 1.6] : [g, [61, 60, 58, 57, 57, 58, 58.6][i / 2], 47.3, 2.5],
    ),
  );
  // rote Striche bei 7 und 8
  strich(c, pkt('247.2,831.2 252.4,831.4'), '#ffb4c4', 1.9, { kappe: 'butt', blur: 0.4 });
  strich(c, pkt('235.4,855.4 243.4,861.2'), '#ffb2c4', 2.6, { kappe: 'butt', blur: 0.4 });
  // x1000 RPM: verwaschener heller Riegel
  strich(c, pkt('187.6,810.4 212.4,809.4'), '#0a0a1c', 6, { blur: 1.2, a: 0.5 });
  strich(c, pkt('188.8,810.4 211.6,809.3'), '#d9d6ec', 2.6, { blur: 0.5 });
  strich(c, pkt('189,811.4 211.4,810.4'), '#ffffff', 1.4, { dash: [2.6, 1.1], kappe: 'butt', blur: 0.35 });
  strich(c, pkt('192,808.8 211,807.9'), '#ffffff', 1.3, { dash: [1.7, 1.4], kappe: 'butt', blur: 0.35 });
  strich(c, pkt('193,810 208,809.3'), '#7f7c9e', 0.9, { dash: [1.2, 2.2], kappe: 'butt', blur: 0.3, a: 0.8 });
  nadel(c, 189.4, 829, 148.8, 842.2, 5.4, 1.3, '#a02c34');
  Z('1', 161.8, 831, 9.4, { blur: 0.4 });
  strich(c, pkt('160,834.6 165,833.2'), '#ffe7b4', 2.4, { blur: 0.5, a: 0.9 });
  nabeRing(c, 200, 824.8, 10.9);
  // Temperatur
  const strichlein = (p, f = '#f6f3fc', w = 1.9) => strich(c, eck(p), f, w, { blur: 0.4, kappe: 'butt' });
  strichlein(pkt('185,850.6 190,854'));
  strichlein(pkt('191.2,844.4 193.6,848.8'));
  strichlein(pkt('208.6,843.8 206.2,848.4'));
  strichlein(pkt('215.6,850.2 210.6,853.6'), '#ef8197');
  Z('C', 182.8, 855.8, 4.6, { w: 900, fett: 0.8, blur: 0.5 });
  schrift(c, 'H', 217.4, 853.8, 3.6, { f: '#c0506e', blur: 0.6, fett: 0.6 });
  const klNadel = (x0, y0, x1, y1) => {
    const p = [
      [x0, y0],
      [x1, y1],
    ];
    strich(c, p, '#8a3c34', 7, { blur: 2, a: 0.7 });
    strich(c, p, '#d08a5c', 3.6, { blur: 0.7, a: 0.8 });
    strich(c, p, '#fff3dc', 2, { blur: 0.35, kappe: 'butt' });
  };
  klNadel(199.8, 856.4, 199.6, 842.2);
  mitBlur(c, 0.5, () => {
    c.fillStyle = '#4a3a5a';
    c.beginPath();
    c.arc(200.2, 860.4, 4.4, 0, TAU);
    c.fill();
    c.beginPath();
    c.arc(200.2, 860.4, 4.5, -2, 1.1);
    c.lineWidth = 1.5;
    c.strokeStyle = '#efe2f2';
    c.stroke();
    c.beginPath();
    c.arc(200.2, 860.4, 4.5, 1.1, 4.3);
    c.strokeStyle = '#8c789c';
    c.stroke();
    // Glanz auf der Kappe
    c.fillStyle = '#f7dcdc';
    c.beginPath();
    c.arc(200.6, 857.6, 1.7, 0, TAU);
    c.fill();
  });
  strich(c, pkt('200.4,865 200.4,872'), '#0a0c1a', 5, { blur: 1.1, a: 0.6 });
  strich(c, pkt('200.6,865.6 200.6,871.6'), '#f5f0fc', 2.4, { blur: 0.45 });
  strich(c, pkt('200.4,866.4 204.2,866.2'), '#e9e2f4', 2.6, { blur: 0.5, kappe: 'butt' });
  fuell(c, pkt('197.6,872.4 200.4,869.4 203.2,872.4 200.4,875.2'), '#f9f4ff', { blur: 0.45 });
  leuchtring(c, X, Y, DREHZAHL);

  // Tacho
  const U = 419.4,
    V = 817.4;
  zifferblatt(
    c,
    U,
    V,
    58.4,
    [14, 25, 33, 41, 48, 54],
    farben(`373758 343953 434a5e 4e5165 4a5069 3f587a
    363553 393b59 464962 4b4f63 495267 4a5d7a
    41324f 534055 3f3b4e 31314d 272f4f 1b385f
    5b3a4d 6f4556 4c3a54 37314a 292f4e 1a3c64
    824055 733b53 4e334b 3b304a 34304d 2c3a5c
    923e51 803a4d 663953 5d3f54 503e55 474562
    523765 423450 484458 4c495a 4a475e 404c6a
    413661 363752 404558 4a4c60 464c62 41536c
    2c2a4b 292c4a 343853 373d4d 2e364a 1e3452
    383a56 262b47 333850 343749 2a3045 1a3250
    302d4c 32314c 3d3f54 3a4053 29374f 183a5a
    383859 333a55 434a60 4d5266 414f66 335474`),
  );
  striche(
    c,
    U,
    V,
    [
      137.25, 146.75, 156.4, 165.9, 175.4, 185, 194.1, 203.4, 212.5, 221.6, 230.75, 239.6, 248.6, 257.6, 266.6, 275.6, 284.75, 294, 303.5, 312.75,
      322.1, 331.6, 341.1, 350.6, 360.75, 369.75, 379, 388.25, 397.5,
    ]
      .map((g, i) => (i % 2 ? [g, 57, 50.8, 1.5] : [g, 57, 45.8, 2.4]))
      .slice(1),
  );
  for (const [t, x, y, b] of [
    ['20', 382.8, 819.8, 12.2],
    ['40', 388, 796.8, 12.2],
    ['60', 406, 781.8, 12.2],
    ['80', 429.2, 781, 12.2],
    ['100', 448.8, 794.4, 16.6],
    ['120', 456.6, 817, 16.8],
    ['140', 449.8, 840, 16.6],
  ])
    Z(t, x, y, 7.8, { br: b, fett: 0.6, blur: 0.32 });
  // kleine km/h-Zahlen, im Video nur noch als helle Flecken lesbar
  for (const [t, x, y, b, f = '#e2def0', fett = 0.9] of [
    ['40', 397, 815.2, 5.8, '#d3b8d8'],
    ['80', 404.6, 799.4, 6.2],
    ['120', 421.8, 794.4, 7.6],
    ['160', 437.4, 803.2, 7.6, '#e6e4f2', 1.2],
    ['200', 441.4, 820.6, 8.4],
  ])
    grob(c, [x - 8, y - 5, 16, 10], (k) => {
      schrift(k, t, x, y, 5, { br: b + 2, f: '#141426', a: 0.5, fett: 1.6 });
      schrift(k, t, x, y, 3.7, { br: b, f, w: 900, fett: fett * 0.5 });
    });
  grob(
    c,
    [407, 795, 25, 14],
    (k) => {
      schrift(k, 'MPH', 418.8, 801.8, 5.4, { br: 15.4, f: '#141426', a: 0.6, fett: 1.6 });
      schrift(k, 'MPH', 418.8, 801.8, 4.8, { br: 14.6, f: '#fbf8ff', w: 700, fett: 0.25 });
    },
    1.3,
  );
  for (const [x0, y0, x1, y1] of [
    [409.8, 787.2, 411.6, 791],
    [422.4, 786.6, 421.6, 790.4],
    [434, 790.4, 432.2, 794],
    [399.4, 793, 402.4, 796.6],
    [392, 802.4, 395.8, 804.8],
    [389, 815.6, 392.6, 815.2],
    [391, 827.6, 394.8, 826.4],
    [448.4, 809.6, 444.4, 811],
    [443, 832.2, 446.2, 834.6],
    [444, 797, 439.6, 801.2],
    [444.4, 821, 448.6, 822],
  ])
    strichlein(
      [
        [x0, y0],
        [x1, y1],
      ],
      '#e6e6f2',
      1.7,
    );
  nadel(c, 412.6, 825.6, 379.4, 855.8, 5.6, 1.5, '#b03044');
  mitBlur(c, 0.45, () => {
    c.fillStyle = '#e8904e';
    c.beginPath();
    c.ellipse(392.6, 842.6, 2.2, 2.6, 0.5, 0, TAU);
    c.fill();
    c.lineWidth = 1.9;
    c.strokeStyle = '#ffeccc';
    c.beginPath();
    c.ellipse(392.6, 842.6, 2.9, 3.6, 0.5, 0, TAU);
    c.stroke();
  });
  nabeRing(c, 420, 817, 10.5, 1.8);
  // Riegel unter der Nabe
  strich(c, pkt('414.6,829.8 426.2,829.2'), '#1a1428', 5, { blur: 0.9, a: 0.6 });
  strich(c, pkt('415.4,829.6 425.6,829'), '#f6efff', 2.6, { blur: 0.45, kappe: 'butt' });
  strich(c, pkt('417.6,830 419,829.9'), '#8d7f9c', 1.1, { blur: 0.4 });
  strich(c, pkt('421.8,829.8 423,829.7'), '#8d7f9c', 1.1, { blur: 0.4 });
  // Tank
  strichlein(pkt('406.4,842 411.4,845.2'));
  strichlein(pkt('412,835.6 414.4,839.4'));
  strichlein(pkt('420.4,833.6 421,839.6'), '#ece2ee', 1.7);
  strichlein(pkt('429,835 427.4,839'));
  strichlein(pkt('436,841.4 431,844.6'));
  for (const [t, x, y] of [
    ['E', 404.4, 846.6],
    ['F', 437.2, 844.8],
  ])
    grob(
      c,
      [x - 6, y - 6, 12, 12],
      (k) => {
        schrift(k, t, x, y, 5.6, { w: 900, f: '#121020', a: 0.6, fett: 1.6 });
        schrift(k, t, x, y, 4.4, { w: 900, f: '#f4eef8', fett: 0.5 });
      },
      1.4,
    );
  klNadel(422.6, 846.6, 424.6, 835);
  mitBlur(c, 0.5, () => {
    c.fillStyle = '#6a3850';
    c.beginPath();
    c.arc(421.8, 850.4, 4.2, 0, TAU);
    c.fill();
    c.beginPath();
    c.arc(421.8, 850.4, 4.4, -3.2, 0.2);
    c.lineWidth = 1.7;
    c.strokeStyle = '#fbdfe0';
    c.stroke();
    c.beginPath();
    c.arc(421.8, 850.4, 4.4, 0.2, 3.1);
    c.strokeStyle = '#b48aa4';
    c.stroke();
    c.fillStyle = '#f9e2e4';
    c.beginPath();
    c.arc(422.6, 847.6, 1.6, 0, TAU);
    c.fill();
  });
  // Zapfsaeule
  grob(
    c,
    [413, 852, 20, 16],
    (k) => {
      k.fillStyle = '#0c1226';
      k.globalAlpha = 0.6;
      k.fillRect(416.6, 854.6, 12.4, 11.4);
      k.globalAlpha = 1;
      k.fillStyle = '#fbf8ff';
      k.fillRect(418.4, 855.8, 5.8, 9.2);
      k.fillRect(417.4, 863.6, 7.8, 1.6);
      k.fillStyle = '#8f8aa4';
      k.fillRect(420, 857.4, 2.6, 2);
      strich(k, pkt('424.4,857 427.6,859.6 427.6,863.4 425.6,863.6'), '#f0edf8', 1.5);
    },
    1.4,
  );
  leuchtring(c, U, V, TACHO);

  // Mittelfeld
  const rot = (x, y, h, ball) => {
    mitBlur(c, 2.4, () => figur(c, x, y, h * 1.12, '#d80024', ball));
    mitBlur(c, 0.6, () => figur(c, x, y, h, '#ff2f4a', ball));
    mitBlur(c, 0.6, () => {
      c.globalAlpha *= 0.55;
      figur(c, x - 0.1, y - 0.3, h * 0.94, '#ffb9c4', ball);
    });
    // Ausfransungen: dunkle Risse wie im gestauchten Video
    strich(
      c,
      [
        [x - 1.4, y + 1.6],
        [x + 1.6, y + 4.4],
      ],
      '#c40a26',
      1,
      { blur: 0.4, a: 0.7 },
    );
  };
  rot(297.2, 767.6, 11.2, false);
  rot(320.4, 766.8, 11.4, true);
  // Blinkerpfeile (aus)
  const pfeil = (x, y, d) => {
    fuell(
      c,
      eck([
        [x - d * 4.6, y],
        [x - d * 0.6, y - 2.4],
        [x - d * 0.6, y + 2.4],
      ]),
      '#71727f',
      { blur: 0.8 },
    );
    strich(
      c,
      [
        [x - d, y],
        [x + d * 3.6, y - 0.1],
      ],
      '#5c5d6c',
      1.8,
      { blur: 0.7, kappe: 'butt' },
    );
  };
  pfeil(271.4, 768, 1);
  pfeil(344.4, 765.6, -1);
  const rahmen = (p, r, f, st, w) => {
    rundeck(c, p, r);
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (st) {
      c.strokeStyle = st;
      c.lineWidth = w;
      c.stroke();
    }
  };
  const feld = pkt('266.2,782.6 352.6,779.8 355.6,860.6 267.6,863.4');
  rahmen(feld, 7, verlauf(c, [270, 780], [350, 860], ['#0b0a19', '#0e0d1e', '#14132a']), null, 0);
  mitBlur(c, 0.9, () => rahmen(feld, 7, null, '#05050e', 3));
  mitBlur(c, 0.4, () => rahmen(feld, 7, null, '#696579', 1.3));
  for (const [t, x, y, h, w, f] of [
    ['P', 291.2, 790.7, 6.7, 700, '#cfc4d6'],
    ['R', 303.6, 790.3, 6.7, 700, '#d2c6d8'],
    ['N', 315.8, 789.9, 6.8, 700, '#dcd6e4'],
    ['D', 328.2, 789.5, 7, 900, '#ffffff'],
  ])
    schrift(c, t, x, y, h, { w, f, blur: 0.42, dreh: -0.03, fett: w > 800 ? 0.6 : 0.1 });
  const warn = pkt('271.8,803.8 348.4,801 350,834.2 272.8,837.4');
  mitBlur(c, 2.2, () => rahmen(warn, 1.6, null, '#5c0414', 5));
  rahmen(warn, 1.2, verlauf(c, [300, 802], [306, 837], ['#980616', '#980518', '#9a081c', '#9f2036', '#900e28', '#8c0a24']), null, 0);
  drin(c, eck(warn), () => {
    c.fillStyle = waag(c, {
      272: 'rgba(90,0,10,.3)',
      296: 'rgba(160,0,20,.2)',
      312: 'rgba(190,20,40,.25)',
      330: 'rgba(160,10,30,.15)',
      350: 'rgba(110,0,20,.2)',
    });
    c.fillRect(268, 798, 86, 44);
    strich(c, eck(warn), '#5a0210', 4.4, { zu: true, blur: 1, a: 0.75 });
  });
  mitBlur(c, 0.4, () => rahmen(warn, 1.2, null, '#f0687a', 1.4));
  mitBlur(c, 1.8, () => figur(c, 311, 813, 12.4, '#d8202c', true));
  mitBlur(c, 0.7, () => figur(c, 311, 813, 11.2, '#fb6a70', true));
  // Meldung: Buchstaben laufen zu einem hellen Band zusammen
  grob(
    c,
    [270, 820, 82, 16],
    (k) => {
      schrift(k, 'CHECK AIRBAG SYSTEM', 311, 828, 5.6, { br: 75, w: 900, f: '#4a0010', a: 0.75, dreh: -0.035, fett: 2.2 });
      schrift(k, 'CHECK AIRBAG SYSTEM', 311, 828, 4.7, { br: 73, w: 900, f: '#fff0ec', dreh: -0.035, fett: 0.75 });
    },
    1.05,
  );
  for (const [t, x, y, b] of [
    ['74°F', 285, 851.4, 15.6],
    ['48,213 mi', 326, 849.6, 32],
  ])
    grob(
      c,
      [x - b / 2 - 4, y - 7, b + 8, 14],
      (k) => {
        schrift(k, t, x, y, 6.4, { br: b + 1.4, f: '#04040e', a: 0.6, dreh: -0.03, fett: 2 });
        schrift(k, t, x, y, 5.5, { br: b, f: '#fbf8fd', w: 900, dreh: -0.03, fett: 0.2 });
      },
      1.5,
    );
  // Warnlampen
  fleck(c, 274, 878.4, 13, 11, '#8a7a00', 0.55);
  mitBlur(c, 0.6, () => {
    c.fillStyle = '#f6e63a';
    c.beginPath();
    c.ellipse(274.2, 878.6, 6.6, 5.2, 0, 0, TAU);
    c.fill();
    c.fillRect(270.4, 872.6, 5.6, 3.4);
    c.fillRect(277.6, 874.2, 3, 3);
    c.strokeStyle = '#fffcb4';
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(274.2, 878.6, 4.9, 3.7, 0, 2.6, 6.6);
    c.stroke();
    c.fillStyle = '#645c08';
    c.beginPath();
    c.ellipse(274.6, 878.8, 2.7, 2.1, 0, 0, TAU);
    c.fill();
  });
  // ausgeschaltete Lampen: Reifen, Reifendruck, Batterie, Schloss - grau und verwaschen
  grob(
    c,
    [284, 868, 76, 20],
    (k) => {
      k.strokeStyle = '#5c5e72';
      k.lineWidth = 1.7;
      for (const [x, y, art] of [
        [293.4, 878, 0],
        [312.2, 877.2, 1],
        [331, 876.4, 2],
        [349.6, 875.6, 1],
      ]) {
        k.beginPath();
        if (art === 2) {
          k.rect(x - 4.4, y - 3.2, 8.8, 6.6);
          k.moveTo(x - 3.4, y - 4.8);
          k.lineTo(x - 1, y - 4.8);
          k.moveTo(x + 1, y - 4.8);
          k.lineTo(x + 3.4, y - 4.8);
          k.moveTo(x - 3, y);
          k.lineTo(x - 0.8, y);
          k.moveTo(x + 0.8, y);
          k.lineTo(x + 3, y);
        } else if (art === 1) {
          k.arc(x, y - 0.6, 4, W(130), W(410));
          k.moveTo(x - 4.2, y + 3.8);
          k.lineTo(x - 1.6, y + 4);
          k.moveTo(x + 1.6, y + 4);
          k.lineTo(x + 4.2, y + 3.6);
          k.moveTo(x, y - 2.4);
          k.lineTo(x, y + 1);
        } else {
          k.ellipse(x, y + 0.2, 3.8, 4.6, 0, 0, TAU);
          k.moveTo(x - 1.2, y);
          k.lineTo(x + 2, y);
          k.moveTo(x - 3.8, y - 3.6);
          k.lineTo(x + 3.6, y - 4);
        }
        k.stroke();
      }
    },
    1,
  );
};

// ---------- Lenksaeule ----------
const saeulenkasten = (c) => {
  const k = pkt(
    '270.6,1078! 271.6,1050 272.8,1027 276.1,1016.5 279.9,1007.6 283.4,1003 291,999.2 300,998 350,997.7 357.8,999.4 363.3,1002.9 368.9,1014.6 372,1024 374,1048 376.2,1078!',
  );
  strich(c, k, '#0c0f18', 3, { blur: 1.2 });
  fuell(c, k, waag(c, { 270: '#454b56', 280: '#4b505c', 292: '#525563', 320: '#555868', 345: '#585b6b', 366: '#5e5e70', 376: '#676676' }));
  drin(c, k, () => {
    fuell(
      c,
      pkt('262,985! 385,985! 385,1021.6! 366,1022.4 330,1023 292,1024.4 281,1027 274,1032! 262,1040!'),
      senk(c, { 996: '#3b4252', 1006: '#363e52', 1016: '#313b54', 1024: '#354059' }),
      { blur: 0.5 },
    );
    strich(c, k.slice(10, 13), '#8d8b9a', 1.6, { blur: 0.5, a: 0.8 });
    strich(c, k.slice(12, 15), '#74727f', 1.4, { blur: 0.5, a: 0.6 });
    strich(c, k.slice(0, 7), '#5c626e', 1.4, { blur: 0.6, a: 0.6 });
    c.fillStyle = senk(c, { 1062: 'rgba(20,20,40,0)', 1077: 'rgba(16,16,36,.35)' });
    c.fillRect(260, 1060, 130, 20);
  });
};
const kappe = (c) => {
  const p = pkt(
    '252,1099 252.7,1090.8 256,1085.9 261.3,1082 268.1,1079.3 300,1077 340,1076 374,1075.2 382.8,1077.4 389.2,1081.2 392.4,1087.2 394.4,1096.1 394.3,1104 390.5,1109.9 383.2,1113.1 340,1114.8 300,1115.9 267.9,1116.6 258.2,1113 252.4,1106.7',
  );
  strich(c, p, '#05070f', 3.4, { zu: true, blur: 1 });
  fuell(
    c,
    p,
    senk(c, {
      1077: '#5a5a66',
      1086: '#5c5b69',
      1095: '#565465',
      1100: '#4a4958',
      1103: '#3d3e4e',
      1105: '#272838',
      1107: '#141526',
      1109.4: '#040516',
      1116: '#02030d',
    }),
  );
  drin(c, p, () => {
    c.fillStyle = waag(c, { 251: 'rgba(60,66,80,.75)', 262: 'rgba(74,78,90,.35)', 285: 'rgba(80,80,96,0)', 390: 'rgba(100,92,104,.2)' });
    c.fillRect(250, 1078, 146, 24);
  });
  strich(c, pkt('252.8,1105 251.8,1098 252.6,1090 256,1085 262,1081'), '#6a6e7a', 1.3, { blur: 0.45 });
  strich(c, pkt('382,1077 389.6,1081 392.8,1087 394.6,1095'), '#a3a0ae', 1.4, { blur: 0.4 });
  strich(c, pkt('392,1096 393,1101 391.4,1106'), '#1a1826', 2.4, { blur: 0.8 });
  strich(c, pkt('252.8,1109.6 256.4,1112.4 261,1114.4 265,1114.8'), '#777a88', 1.4, { blur: 0.4, a: 0.9 });
  strich(c, pkt('376,1113 383,1111.8 389,1109.2 392,1106'), '#55545f', 1.4, { blur: 0.45, a: 0.85 });
  strich(
    c,
    pkt('262,1081.2 268,1079 276,1078.4 300,1077.4 345,1076.2 374,1075.8 381,1077 385,1078.8'),
    waag(c, { 261: 'rgba(220,220,235,.2)', 268: '#ffffff', 376: '#ffffff', 386: 'rgba(230,225,240,.25)' }),
    3,
    { blur: 0.25 },
  );
  // Oberkante der Nabe schaut unter der Kappe hervor
  strich(
    c,
    pkt('262,1115.6 272,1116.2 300,1115.8 320,1115 345,1114.4 380,1113'),
    waag(c, { 263: '#4b4e60', 280: '#3e4055', 296: '#4a4c62', 304: '#28374a', 322: '#1d2c3a', 340: '#4a4a60', 360: '#5c5a6e', 380: '#6a6878' }),
    1.5,
    { blur: 0.5 },
  );
};

// ---------- Lenkrad ----------
// Kranz: aussen, innen, Farben quer von aussen nach innen (Lagen siehe QUER); Kanten und Farben gemessen
const QUER = [0.04, 0.1, 0.17, 0.25, 0.35, 0.47, 0.6, 0.74, 0.87, 0.96];
const KRANZ = stationen(`
  62,1262 104,1262 0c0b1f 04081a 020618 030517 020719 050a20 090f27 131930 1b1e35 1f2235
  60.4,1215.0 101.0,1215.0 0c0b1f 04081a 020618 030517 020719 050a20 090f27 131930 1b1e35 1f2235
  58.8,1182.0 99.6,1180.0 060c1c 050c1c 040d1d 050e1f 060e20 080f23 0a1227 10172b 191f33 121528
  58.6,1164.0 99.4,1170.0 050d1e 040d1d 050d1e 060e20 050f21 061125 0a142a 111a2d 181d2e 1e2133
  59.3,1154.0 108.6,1158.0 050d1d 050d1c 050d1e 040f21 040f24 051128 0c142a 131a29 1a1e2b 282e43
  60.7,1140.1 108.9,1150.5 050d1d 050d1c 050d1e 040f21 040f24 051128 0c142a 131a29 1a1e2b 282e43
  64.0,1117.6 110.6,1129.3 080f1f 070e20 070f23 070f26 050f26 050f27 071026 121728 232533 373a4a
  69.0,1096.7 114.7,1107.7 0b0e1d 0b0f1f 0e1429 10172f 131b32 151d33 1b2137 262938 2f2f3c 34343e
  75.6,1076.8 121.9,1084.8 0f1022 0f1225 10152c 141a32 182039 1e253d 25293e 2b2c3b 2b2d36 2d2f39
  83.6,1057.7 131.5,1062.2 111524 101426 12182c 161d34 192038 1e233b 242637 272833 272831 282b35
  92.8,1039.3 143.8,1041.0 13182a 11162a 12172f 161b35 1a203b 1f243b 222536 21232f 21242c 22262b
  104.1,1020.5 157.5,1021.4 151b2d 141a2f 161c33 181e37 1d223c 1e2337 1f2331 1f212e 1e222d 1e242e
  118.3,1000.2 171.0,1005.7 181e32 161c34 161c38 181d3a 1b203c 202338 202231 171e27 161f26 1a242c
  135.0,980.0 186.3,991.3 1e233c 1b203c 1a1f3b 1c213d 1c223b 1e2439 1a1f2d 161b23 101720 171f27
  154.5,960.7 205.7,975.6 232940 1f253e 1d233e 1e2340 1f243f 1e2338 181d2e 131824 0e141d 151b21
  176.5,942.7 226.6,962.0 292f44 252b42 222843 212642 202641 1f233b 1c1c2e 12131f 090d17 080e14
  201.1,926.4 246.4,952.7 2c3349 2a304a 292e4a 272e4a 252b46 22283f 181f2f 0b111d 030912 0d1118
  228.3,912.7 266.2,945.7 393e59 333a54 2d344f 282f4a 262c48 212841 121b2c 0b0e1a 020710 0e141b
  259.1,902.3 286.4,940.8 42485b 3b4457 343d54 2e3650 283049 1e263c 111829 020c15 00050a 0d0f16
  290.2,895.2 306.0,938.0 7b7387 706c81 4f495e 423d53 38344a 28263b 161426 060612 010107 1e2327
  318.1,891.6 322.9,936.8 9d9bac d2d0df 676474 504e5e 393648 2a283b 1a182d 040512 000007 181e22
  344.9,891.8 340.0,937.5 878996 9695a2 6b6877 5f5c6e 4b4759 2b2940 171529 040411 000008 1a1f25
  372.5,896.6 360.6,940.2 635f71 625f70 646171 6e6c7a 484656 2f2d42 141524 01010c 000207 171a23
  399.3,904.3 381.8,944.8 5b5c70 606074 696a7c 8a8ba1 3e3f55 29293b 151422 01020a 00000b 0b1019
  423.6,912.8 401.2,951.4 5f5e6d 615f6d 80798b b7afc4 4e4459 342d41 151524 00010c 000006 13161c
  446.3,924.1 420.0,960.1 706b7a 676473 938e9d ddd5e6 565666 313143 1b182c 00000f 00000c 10121b
  469.5,939.4 438.2,971.2 757179 908c94 a29daa e2dbeb 555160 2c2c41 111225 00000d 00000b 10141d
  491.3,957.0 455.4,984.5 9a979d dad9dd 96909a e2dce9 4c4c5f 28293f 0d1120 00020c 00020b 181c25
  509.8,976.0 471.4,999.0 807b8a 85828c 85828d a39fae 3c3a4c 252539 0d0e20 00000f 00010e 0e101a
  526.1,996.2 486.0,1015.0 5f5f70 636174 757388 7e7c91 3b394e 25273a 0d0f20 000111 00000c 02040e
  540.2,1016.5 499.0,1032.9 555466 565468 69677a 636177 353348 242236 0f101f 00020e 00010d 0a0e19
  552.4,1037.3 509.9,1051.6 545063 555166 5c596e 53526a 34344b 1e2135 0c1022 00000d 00030f 070915
  562.8,1059.0 518.1,1070.5 484759 4a485d 54516a 4b4965 2f314b 1e203a 0d0f25 00000e 050411 191725
  571.0,1080.6 524.6,1088.5 414053 414155 44455b 3b3c54 2f3049 24243b 0d0f23 000011 02000f 1e1c2b
  576.5,1100.7 529.5,1103.6 403e52 403d52 3c3c51 39394f 2d2f44 1d1e34 101126 040313 070512 1e1e26
  580.3,1120.3 532.8,1118.3 3b384b 373549 2f2f44 23273b 1a1f34 11162b 0c0f22 06081a 0a0a18 181724
  584.6,1150.0 538.0,1150.0 282737 171928 121528 0f1529 0d1429 0a122a 060e27 070d21 0a0b1b 100f1b
  584.8,1168.0 540.0,1168.0 0d101e 101422 0f1422 0e1524 0e1527 0b1326 0a1225 0a1123 0a1122 091121
  583.4,1190.0 534.6,1191.0 121525 101424 0f1524 0e1526 0e1528 0e152a 0e142a 101428 131528 151425
  579.4,1215.0 529.4,1215.0 121323 111324 0f1323 0f1324 0f1226 0e132a 0f132b 14152b 1d1b2c 242130
  569,1262 518,1262 121323 111324 0f1323 0f1324 0f1226 0e132a 0f132b 14152b 1d1b2c 242130`);
const speichen = (c) => {
  // Fussraum, im Kranz rechts neben dem Speichenkopf als hellerer Zwickel sichtbar
  fuell(c, pkt('508.6,1052! 530,1052! 530,1080! 508.6,1080!'), waag(c, { 508: 'rgba(43,42,51,0)', 511.5: '#2a2a32', 530: '#302e37' }), { blur: 0.8 });
  // untere Speichen
  const sl = pkt('98,1166! 104,1162.4 112,1159.4 122,1157 150,1153.4 200,1150 228,1147.8 246,1149.4 253,1151! 256,1240! 100,1240! 100,1204!');
  fuell(c, sl, senk(c, { 1150: '#0a1226', 1165: '#091326', 1180: '#060e22', 1202: '#070e1f', 1206: '#121423', 1222: '#171724', 1240: '#1a1926' }));
  drin(c, sl, () => {
    fuell(c, pkt('236,1160 260,1150 260,1230 244,1220'), '#10101f', { blur: 3, a: 0.7 });
    fuell(c, pkt('252,1204! 100,1204! 100,1240! 252,1240!'), '#17161f', { blur: 0.8, a: 0.8 });
  });
  // Spalt unter der linken Speiche: helle Kante, dahinter der blaue Einsatz
  fuell(c, pkt('100,1205! 111,1206! 112,1240! 100,1240!'), '#1e2230', { blur: 0.8 });
  fuell(c, pkt('112,1205.6! 124,1206.4! 124,1240! 113,1240!'), '#0e1236', { blur: 1 });
  faeden(c, rng(5), pkt('118,1206 118,1222'), 12, 4, '#3a4a8c', { a: 0.5, w: 1.6, lang: 3 });
  strich(c, pkt('111.4,1205.6 112.6,1212 114,1222'), '#8f8f9c', 1.3, { blur: 0.4, a: 0.9 });
  const sr = pkt('394,1147! 404,1143.6 430,1142.6 470,1144.4 510,1146.4 530,1147.8 560,1158! 560,1240! 390,1240!');
  fuell(c, sr, senk(c, { 1143: '#0a1020', 1160: '#091022', 1180: '#0b0f22', 1190: '#0e0f20', 1200: '#17172a', 1215: '#1a1926', 1240: '#1a1926' }));
  // Oberkanten der Speichen: matt silbern, unten weich ins Dunkle, links im Schatten auslaufend
  const licht = (p, f, u) => {
    fuell(c, p, f, { blur: 0.45 });
    drin(c, p, () => {
      strich(c, u, '#1c2130', 2.4, { blur: 1.1, a: 0.75 });
      faeden(
        c,
        rng(8),
        u.map(([x, y]) => [x, y - 3]),
        60,
        2,
        '#ffffff',
        { a: 0.09, w: 1, lang: 7 },
      );
      faeden(
        c,
        rng(9),
        u.map(([x, y]) => [x, y - 3]),
        60,
        2,
        '#000010',
        { a: 0.14, w: 1, lang: 7 },
      );
    });
  };
  licht(
    pkt(
      '105,1163! 109.4,1159.6 122,1156.8 150,1153.4 200,1149.8 228,1147.4 246,1148.8 252.4,1150.6! 252.6,1166! 249,1157 243,1154.4 200,1155 150,1158.4 124,1161.6 109,1163!',
    ),
    waag(c, {
      104: '#1c2534',
      113: '#2c3748',
      126: '#414d5e',
      140: '#555a69',
      165: '#5a6070',
      190: '#676a76',
      215: '#62697c',
      232: '#565d6e',
      246: '#4c525e',
      253: '#5d5c66',
    }),
    pkt('106,1164.6 124,1162 150,1158.8 200,1155.6 243,1155'),
  );
  strich(c, pkt('251.6,1151 252,1168'), '#6a6872', 1.3, { blur: 0.4, a: 0.85 });
  licht(
    pkt(
      '395,1146.6! 404,1143.4 430,1142.2 470,1143.8 510,1145.8 530,1147 538,1149.6 543.4,1154.6! 536,1153.2 510,1151.4 470,1150 430,1149.4 395,1153!',
    ),
    waag(c, { 395: '#63606b', 408: '#6e6c76', 440: '#737380', 470: '#6b7086', 500: '#6c6a74', 530: '#73707a', 544: '#8b8890' }),
    pkt('395,1153 430,1150 470,1150.6 510,1152 540,1154.4'),
  );
  // duenne obere Speichen: matte Oberseite, hellere Unterkante, darunter die dunkle Flanke
  const stab = (o, u, f, s, fl) => {
    const tief = u.map(([x, y]) => [x, y + s]);
    fuell(c, eck([...o, ...[...tief].reverse()]), fl, { blur: 0.6 });
    strich(
      c,
      tief.map(([x, y]) => [x, y + 0.4]),
      '#0b0c15',
      1.4,
      { blur: 0.6, a: 0.8 },
    );
    strich(
      c,
      o.map(([x, y]) => [x, y - 1]),
      '#04060d',
      1.6,
      { blur: 0.8, a: 0.8 },
    );
    fuell(c, eck([...o, ...[...u].reverse()]), f, { blur: 0.35 });
    const mitte = o.map(([x, y], i) => [x, (y + u[i][1]) / 2]);
    faeden(c, rng(3), mitte, 60, 3, '#ffffff', { a: 0.08, w: 1, lang: 7 });
    faeden(c, rng(4), mitte, 60, 3, '#000010', { a: 0.16, w: 1, lang: 7 });
    strich(c, u, '#15161f', 1, { blur: 0.4, a: 0.8 });
  };
  stab(
    pkt('128,1091.4 160,1093 190,1094.8 256,1098.2'),
    pkt('128,1099.8 160,1101 190,1102.6 256,1105.8'),
    verlauf(c, [190, 1094], [189.6, 1103], ['#3a3e49', '#444853', '#575a65', '#62646f', '#575a65']),
    5,
    waag(c, { 128: '#363843', 170: '#30333e', 210: '#2a2c37', 256: '#20232e' }),
  );
  stab(
    pkt('392,1094.6 450,1088.6 513.4,1082'),
    pkt('392,1101.4 450,1096 514.6,1089.6'),
    verlauf(c, [450, 1088], [450.6, 1096.6], ['#5e5d67', '#6f6e78', '#7e7d88', '#83828d', '#706f7a']),
    7,
    waag(c, { 390: '#353341', 420: '#2a2a36', 470: '#252733', 514: '#262733' }),
  );
  // Halter an den Speichenenden
  fuell(c, pkt('118,1068! 135,1050! 132,1084 131,1092! 116,1092!'), '#04050e', { blur: 1.4 });
  fuell(c, pkt('112,1100! 120,1100! 131,1106! 130,1114! 112,1114.6!'), '#0c0b12', { blur: 0.8 });
  fuell(c, pkt('113,1106! 119,1108! 120,1113.6! 113,1113.6!'), '#17151a', { blur: 1 });
  fuell(
    c,
    pkt('119,1088.4! 126,1086.8 129.6,1088.4 130.8,1092 130.6,1104 129.4,1110.6 124,1110.4 121.6,1104 118,1102!'),
    senk(c, { 1087: '#474a52', 1090: '#353842', 1100: '#3c3f4a', 1106: '#2f323c', 1110: '#1d1f29' }),
    { blur: 0.6 },
  );
  fleck(c, 125.6, 1097.6, 3.6, 8.4, '#787a85', 0.8);
  strich(c, pkt('130.4,1091 130.6,1100 130,1108'), '#14151e', 1.4, { blur: 0.6, a: 0.8 });
  fuell(c, pkt('513.6,1107! 536,1107! 541,1150! 517,1146! 515.4,1120'), '#02020f', { blur: 0.9 });
  fuell(c, pkt('515,1080! 526,1082! 534,1104! 516,1103!'), '#0b0a14', { blur: 0.8 });
  fuell(
    c,
    pkt('511.6,1100.4! 522,1100.8 531,1101.4 533,1105! 526,1105.6 511.8,1104.6!'),
    waag(c, { 511: '#2b2a35', 522: '#4a4853', 533: '#5a5762' }),
    { blur: 0.6 },
  );
  fuell(
    c,
    pkt('513.4,1079.4 516,1077.4 520.4,1076.6 523,1079 526.4,1087 530.6,1097 533,1102! 528,1100.6 523.6,1095 519.4,1090.4 515.6,1087.6'),
    verlauf(c, [516, 1092], [525, 1084], ['#2a2833', '#4a4752', '#625f6a', '#6a6772']),
    { blur: 0.6 },
  );
  strich(c, pkt('514.6,1079 518.4,1077.2 522,1078.4 525,1085'), '#8a8792', 1.3, { blur: 0.5, a: 0.8 });
  strich(c, pkt('513.6,1081.6 515.4,1085.6 514.8,1089.6'), '#0a0912', 1.7, { blur: 0.4 });
  strich(c, pkt('519.6,1081 522,1088'), '#3d3a45', 1.6, { blur: 0.6, a: 0.8 });
  // Nabe (schwarz) und Fach mit blauem Knopf
  fuell(
    c,
    pkt('246,1206! 402,1200! 402,1300! 240,1300!'),
    senk(c, { 1206: '#101120', 1229: '#191a27', 1240: '#1a1b28', 1262: '#191a27', 1300: '#14141f' }),
    { blur: 1 },
  );
  const nb = pkt(
    '254.5,1130 258.3,1121.1 264.2,1115.7 300,1114.5 381.8,1114 386.9,1117.1 390.3,1124.3 394,1150 395.1,1190 395.5,1220 384,1225.1 345,1227.5 300,1228.8 268,1228.4 256.8,1224.1 252.2,1190.1 253.1,1160',
  );
  fuell(c, nb, senk(c, { 1112: '#04040f', 1125: '#010214', 1160: '#030413', 1190: '#07070f', 1215: '#070813', 1229: '#0a0a16' }), { blur: 1.4 });
  const matt = { blur: 0.5 };
  strich(c, pkt('252.8,1128.6 255.4,1122.6 259.4,1117.8 264,1115.8'), '#5a5d6c', 1.4, { ...matt, a: 0.9 });
  strich(c, pkt('376,1113.6 382,1113.2 386,1116 390,1121.6'), '#474656', 1.3, { ...matt, a: 0.9 });
  strich(c, pkt('256,1229.4 262,1226.8 267,1227.2 273,1229'), '#5a5964', 1.6, { blur: 0.6 });
  strich(c, pkt('278,1228.8 300,1228.6 345,1227.4 372,1226'), '#3c3b46', 1.4, { blur: 0.6, dash: [13, 4, 26, 2] });
  strich(c, pkt('372,1226 382,1224.4 389,1224 396,1226.6'), '#4a4852', 2.2, { blur: 0.9 });
  strich(c, pkt('250.4,1194 250.4,1201'), '#2f2e3a', 1.2, matt);
  strich(c, pkt('250.6,1211 250.6,1219'), '#2f2e3a', 1.2, matt);
  strich(c, pkt('290,1238 302,1237.8'), '#34323e', 1.2, matt);
  strich(c, pkt('304,1237.6 330,1237 352,1236.2'), '#45434f', 1.3, matt);
  strich(c, pkt('356,1236 378,1235 392,1234'), '#282632', 1.2, matt);
  strich(c, pkt('399,1201.4 416,1202.6'), '#33313c', 1.2, matt);
  const kn = pkt('311.1,1280! 311.5,1255 312.4,1250.1 317.1,1248.1 325,1246.5 332.9,1247.1 337.8,1249.6 339.3,1255 340,1280!');
  strich(c, kn, '#04124a', 5, { blur: 2.4 });
  fuell(c, kn, senk(c, { 1246: '#3f78c4', 1252: '#2a64b6', 1262: '#326cc0', 1272: '#4274c0', 1280: '#3f70ba' }));
  drin(c, kn, () => strich(c, kn, '#7fb0ee', 2, { blur: 0.7, a: 0.7 }));
  strich(c, pkt('316,1248.4 321,1247 327,1246.6 332,1247.4 335.6,1249'), '#e8f6ff', 1.8, { blur: 0.4 });
  strich(c, pkt('379.4,1235 378.6,1280'), '#4d4668', 2, { blur: 0.4 });
  strich(c, pkt('381.4,1235 381,1280'), '#140f2c', 2, { blur: 0.4 });
  fuell(c, eck(pkt('382.2,1234.8 386.4,1235 386.8,1280 383.6,1280')), '#f1edfb', { blur: 0.3 });

  // Tastenfelder
  const feld = (p, ecken, oben) => {
    mitBlur(c, 3, () => {
      rundeck(c, p, 6);
      c.globalAlpha = 0.6;
      c.strokeStyle = '#0a1a64';
      c.lineWidth = 4;
      c.stroke();
    });
    rundeck(c, p, 6);
    c.fillStyle = verlauf(c, [p[0][0], p[0][1]], [p[0][0] + 4, p[3][1]], ['#041a4a', '#051d4e', '#0a204e', '#13264a', '#16223a', '#101a30']);
    c.fill();
    c.save();
    c.clip();
    // warme Spiegelungen in den unteren Ecken
    for (const [x, y, rx, ry, f, a] of ecken) fleck(c, x, y, rx, ry, f, a);
    rundeck(c, p, 6);
    c.strokeStyle = '#020a2c';
    c.lineWidth = 5;
    c.filter = `blur(${0.8 * c.px}px)`;
    c.stroke();
    c.restore();
    mitBlur(c, 0.35, () => {
      rundeck(c, p, 6);
      c.strokeStyle = verlauf(c, [p[0][0], p[0][1]], [p[0][0], p[3][1]], [oben, '#5d80cc', '#7a8fce', '#8b9ad0', '#8f9acc']);
      c.lineWidth = 1.35;
      c.stroke();
    });
    mitBlur(c, 0.3, () => {
      rundeck(c, p, 6);
      c.strokeStyle = '#c4ccf2';
      c.lineWidth = 0.8;
      c.globalAlpha = 0.45;
      c.setLineDash([9, 5, 21, 8, 4, 3]);
      c.stroke();
    });
  };
  const sy = '#d4e0fb';
  feld(
    pkt('153.8,1156.8 238,1154.2 238.4,1196.6 154,1199.2'),
    [
      [160, 1186, 7, 14, '#2e2622', 0.55],
      [190, 1192, 30, 7, '#2a2230', 0.6],
      [232, 1184, 7, 15, '#28302a', 0.55],
    ],
    '#4f86d6',
  );
  const zeichen = (p, w = 1.2, f = sy) => {
    strich(c, p, '#020a28', w + 1.6, { blur: 0.6, a: 0.6 });
    strich(c, p, f, w, { blur: 0.32 });
  };
  // Hoerer, Stimme
  zeichen(pkt('172.6,1159.8 169.6,1161.2 167.8,1162.8 169,1165 172.4,1166.8 175.6,1167.4'), 1.3);
  zeichen(pkt('174.6,1167.2 178.6,1166.6 181.6,1164.8'), 1.7);
  strich(c, pkt('168.6,1161 171.4,1163.4'), '#0a1c48', 0.9, { blur: 0.3 });
  mitBlur(c, 0.3, () => {
    c.strokeStyle = sy;
    c.lineWidth = 1.3;
    c.beginPath();
    c.ellipse(213, 1162.8, 4.2, 2.3, -0.05, 0, TAU);
    c.stroke();
  });
  zeichen(pkt('219,1160.6 220.8,1162.8 219.4,1165'), 1.4);
  zeichen(pkt('222.4,1159.6 224.8,1162.4 222.6,1165.4'), 1.2);
  zeichen(pkt('171.6,1177.2 179.2,1176.8'), 0.9, '#aebfe2');
  strich(c, pkt('175.4,1174.8 175.4,1179.4'), '#c6d3f0', 1.5, { blur: 0.4 });
  fleck(c, 175.4, 1177, 2.2, 2.2, '#f2f6ff', 1);
  zeichen(pkt('212.2,1176.4 219.6,1176'), 0.9, '#9fb0d4');
  const drei = (p, f = '#d6dcea') => {
    fuell(c, eck(p), f, { blur: 0.45 });
    const [q, r, s] = p;
    strich(
      c,
      [
        [(q[0] * 2 + r[0]) / 3, (q[1] * 2 + r[1]) / 3],
        [(q[0] + s[0]) / 2, (q[1] + s[1]) / 2 + 0.4],
      ],
      '#39465e',
      0.8,
      { blur: 0.3, a: 0.7 },
    );
  };
  drei(pkt('171.4,1190.6 180,1187.8 179,1192.8'));
  drei(pkt('211.6,1187 212.4,1191.6 220.2,1189'));
  feld(
    pkt('409.8,1149.6 491.8,1147.2 493.4,1189.2 411,1191.6'),
    [
      [416, 1180, 7, 13, '#23302c', 0.5],
      [450, 1186, 30, 6, '#1c2438', 0.6],
      [486, 1180, 7, 14, '#262a26', 0.5],
    ],
    '#5a9ae0',
  );
  // Telefon mit Pfeil: nur noch als gebrochener Bogen zu sehen
  zeichen(pkt('423.6,1156.6 426,1154.4 429.4,1153.2 433.6,1153.4 437.6,1155.8'), 1.3);
  zeichen(pkt('428,1156.6 431.6,1157.8 434,1155.2'), 1.1);
  zeichen(pkt('423.4,1156.6 426.4,1156.4'), 1.4);
  const worte = (T, box) =>
    grob(
      c,
      box,
      (k) => {
        for (const [t, x, y, br, h, f, w] of T) {
          schrift(k, t, x, y, h, { br: br + 1, f: '#020a28', a: 0.6, dreh: -0.03, fett: 1.4 });
          schrift(k, t, x, y, h, { br, f, w, dreh: -0.03 });
        }
      },
      1.25,
    );
  worte([['CANCEL', 471, 1155, 37, 4.4, '#dfe9ff', 700]], [446, 1149, 50, 12]);
  strich(c, pkt('489.4,1147.4 491.4,1149.4'), '#ffffff', 1.4, { blur: 0.4, a: 0.8 });
  worte(
    [
      ['RES', 427, 1169, 15, 3.4, '#a9bfe0', 700],
      ['+', 439, 1168.8, 3, 3, '#c6d6f0', 700],
      ['SET', 468, 1168.2, 14, 3.4, '#a4b9da', 500],
    ],
    [416, 1163, 66, 11],
  );
  strich(c, pkt('478,1167.4 482,1167'), '#8296ba', 0.9, { blur: 0.35 });
  drei(pkt('427.4,1184.6 431.6,1181 435.8,1184.4'));
  drei(pkt('468,1181 476.6,1180.6 472,1183.6'));
};
// Lichtsaum einer Kante: duenne Linie, deren Helligkeit unregelmaessig schwankt
function saum(c, R, p, f, w, a) {
  c.save();
  const L = p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  strich(c, p, f, w, { blur: 0.45, a: a * 0.75 });
  const dash = [];
  for (let l = 0; l < L;) {
    const z = [6 + R() * 14, 3 + R() * 9];
    dash.push(...z);
    l += z[0] + z[1];
  }
  strich(c, p, f, w, { blur: 0.6, a: a * 0.4, dash, kappe: 'butt' });
  c.restore();
}
const kranz = (c) => {
  const A = KRANZ.map((k) => k[0]),
    I = KRANZ.map((k) => k[1]);
  const ring = [...A, ...[...I].reverse()].map((q, i, L) => (i === 0 || i === A.length - 1 || i === A.length || i === L.length - 1 ? [...q, 1] : q));
  fuell(c, ring, '#04050c', { blur: 3, a: 0.5 });
  // rechts aussen liegt ein schmaler dunkler Spalt am Kranz
  strich(c, A.slice(20, 36), '#070711', 6, { blur: 1.2, a: 0.8 });
  c.save();
  zug(c, ring);
  c.clip();
  band(c, KRANZ, QUER, { teil: 8, quer: 44 });
  const R = rng(12);
  // Narbung: im Dunkeln kaum zu sehen, im Glanz deutlicher
  c.lineWidth = 0.7;
  for (let i = 0; i < 2600; i++) {
    const x = 50 + R() * 545,
      y = 885 + R() * 345;
    c.strokeStyle = R() < 0.5 ? 'rgba(200,200,230,.035)' : 'rgba(0,0,10,.1)';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (R() - 0.5) * 3, y + (R() - 0.5) * 3);
    c.stroke();
  }
  // oberes Glanzlicht
  strich(
    c,
    pkt('288,896.4 296,893.8 312,892.6 330,892.6 346,893.6 356,895'),
    waag(c, { 288: 'rgba(190,186,200,0)', 298: '#d2cedc', 318: '#efecf8', 336: '#dcd9e6', 356: 'rgba(160,156,176,0)' }),
    3,
    { blur: 0.8 },
  );
  faeden(c, R, pkt('290,896 312,894.4 336,894.6'), 30, 1.9, '#ffffff', { a: 0.6, w: 1.3, lang: 5, blur: 0.4 });
  faeden(c, R, pkt('288,898 312,896.8 344,897'), 22, 1.5, '#4c4a5c', { a: 0.5, w: 1.3, lang: 4, blur: 0.5 });
  faeden(c, R, pkt('300,899 340,898.6 380,904'), 26, 5, '#0c0c1c', { a: 0.16, w: 1.6, blur: 0.9, lang: 9 });
  // Stauchfalten im Leder
  for (const [x, y] of [
    [366, 902.6],
    [370, 903.4],
    [374, 905],
  ]) {
    strich(c, pkt(`${x - 1.4},${y + 0.4} ${x + 0.6},${y + 3.6} ${x + 3},${y + 6.6}`), '#a19eb0', 1, { blur: 0.6, a: 0.25 });
    strich(c, pkt(`${x},${y} ${x + 2},${y + 3.4} ${x + 4.4},${y + 6.4}`), '#1c1a2a', 1.2, { blur: 0.6, a: 0.36 });
  }
  // Glanzgrat auf der rechten Haelfte: vorn breit und fast weiss, nach unten zerfranst
  const g1 = pkt(
      '378,908.4 392,914.2 408,919.6 424,926.2 440,933.6 456,943.2 470,953 484,962.4 490,967.8 496,974.4 501,981 506.4,985.6 510.6,994 516,1000 519.4,1007',
    ),
    g2 = pkt('462,933 474,941 486,951.4 497,961.6 506,972.4 514,984 520,994');
  strich(
    c,
    g1,
    waag(c, {
      378: 'rgba(214,214,230,.1)',
      394: '#aeacbf',
      420: '#b9b7cb',
      446: '#d9d7e7',
      470: '#ece8f4',
      488: '#e6e2ec',
      496: '#bcb9c6',
      508: '#a3a1b0',
      520: 'rgba(130,128,148,.2)',
    }),
    3.4,
    { blur: 0.8, a: 0.9 },
  );
  faeden(c, R, g1.slice(2, 8), 50, 1.4, '#ffffff', { a: 0.6, w: 1.4 });
  faeden(c, R, g1.slice(3, 9), 30, 2, '#c8c6d8', { a: 0.6, w: 1.6, lang: 5, blur: 0.5 });
  faeden(c, R, g1.slice(8), 34, 2.4, '#cfccda', { a: 0.6, w: 1.7, lang: 4, blur: 0.5 });
  strich(c, g2, waag(c, { 462: 'rgba(170,168,170,0)', 474: '#a8a5a4', 488: '#d4d0ce', 502: '#bcb8b4', 520: 'rgba(150,146,158,0)' }), 5.4, {
    blur: 1.1,
    a: 0.6,
  });
  faeden(c, R, g2.slice(0, 5), 34, 2.8, '#fdfbf6', { a: 0.65, w: 1.3, lang: 5, blur: 0.5 });
  faeden(c, R, g2.slice(0, 5), 40, 3.2, '#35323a', { a: 0.75, w: 1.3, lang: 5, blur: 0.5 });
  faeden(c, R, pkt('500,970 510,981 520,994 530,1010 540,1028 550,1048'), 60, 6, '#33313f', { a: 0.4, w: 2, lang: 5, blur: 0.8 });
  faeden(c, R, pkt('500,970 510,981 520,994 530,1010 540,1028'), 40, 5.4, '#9b98a8', { a: 0.4, w: 1.6, lang: 5, blur: 0.7 });
  // dunkle Mulde zwischen den Graten
  strich(c, pkt('446,926.6 460,935 474,945.6 486,955.4 494,964'), '#4a4652', 1.8, { blur: 0.6, a: 0.7 });
  // Zacken unter dem Grat
  faeden(c, R, pkt('440,934 470,953.6 486,966 505,988 522,1012'), 30, 1.2, '#2c2a3e', { a: 0.5, w: 1.6, lang: 4, blur: 0.5 });
  // Glanzflecken im unteren rechten Bogen
  for (const [x, y, w, h, a] of [
    [524.6, 1011, 2, 2.6, 0.9],
    [523, 1013.4, 1.8, 2, 0.6],
    [530, 1019.6, 2, 3, 0.4],
    [533.4, 1026, 2, 3, 0.5],
    [541, 1038, 3, 5, 0.25],
    [552, 1060, 3.4, 4, 0.2],
  ])
    fleck(c, x, y, w * 1.6, h * 1.6, '#b7b3c8', a);
  fleck(c, 545, 1068, 16, 20, '#2f2a56', 0.35);
  fleck(c, 556, 1128, 16, 18, '#0c1c26', 0.45);
  c.restore();
  // Kantenlinien (Lichtsaum), innen bis zu den unteren Speichen
  const rand = (p, f, w, a) => saum(c, R, p, f, w, a);
  rand(pkt('104,1163 108.2,1158 109,1148 110.4,1129.3 114.7,1107.7'), '#6a6c7a', 1.5, 0.9);
  rand(pkt('113,1115 116.5,1101 121.9,1084.8'), '#55565a', 1.1, 0.7);
  rand(I.slice(6, 13), '#5c666c', 1.1, 0.9);
  rand(I.slice(12, 17), '#4a545e', 1.1, 0.85);
  rand(I.slice(16, 25), '#5c656e', 1.1, 0.9);
  rand(I.slice(24, 31), '#5c646f', 1.1, 0.9);
  rand(I.slice(30, 36), '#6f6c79', 1.2, 0.9);
  strich(c, pkt('528.4,1099 530.6,1106 533,1120 534.8,1134 535.8,1143.6'), '#5f5c69', 1.7, { blur: 0.5, a: 0.95 });
  rand(pkt('58.2,1176 60.7,1140.1 64,1117.6 69,1096.7'), '#46525f', 1.3, 0.9);
  rand(pkt('66,1107 69,1096.7 75.6,1076.8 83.6,1057.7 90,1044.6'), '#6f6a78', 1.2, 0.9);
  rand(A.slice(9, 13), '#535d6c', 1, 0.6);
  rand(A.slice(12, 18), '#6a7284', 1.1, 0.8);
  rand(A.slice(22, 33), '#6e6b7c', 1.1, 0.65);
  rand(pkt('575,1095 577.4,1105 580.3,1120.3 582.8,1139.8 584.5,1160 584.4,1181 582.4,1200 580,1214'), '#7f7c90', 1.1, 0.8);
  strich(c, pkt('535.2,1192 532.4,1204 529.4,1217 526.8,1229 523,1246'), '#7f7c88', 1.4, { blur: 0.4 });
  // Spitze der rechten Speiche liegt auf dem Kranz auf
  fuell(
    c,
    pkt('532,1146.6! 537,1147.6 540.6,1150.4 544,1154! 539.4,1152.8 532,1151.6!'),
    waag(c, { 532: '#5e5c65', 538: '#76737d', 544: '#5b5964' }),
    { blur: 0.4 },
  );
  // Naehte: ungleich lange, helle Stiche in einer dunklen, unruhigen Rille
  const naht = (n, stiche, tupfer, f) => {
    strich(c, n, '#05050f', 2.4, { blur: 0.7, a: 0.85 });
    for (const [x, y, w] of tupfer) fleck(c, x, y, w, w, '#02020a', 0.95);
    for (const [x0, y0, x1, y1, w, a] of stiche)
      strich(
        c,
        [
          [x0, y0],
          [x1, y1],
        ],
        f,
        w,
        { blur: 0.4, a },
      );
  };
  naht(
    pkt('147,966 148.4,970.6 151.6,976 157,983.4 163,989.8 169,994.8 175,998.4'),
    [
      [147, 964.4, 146.7, 965.8, 1, 0.6],
      [147.7, 968.4, 148, 969.8, 1.3, 0.8],
      [149.4, 972.4, 150.8, 974.8, 1.6, 0.95],
      [153.3, 977.8, 155.2, 980.2, 1.7, 0.95],
      [158.4, 984.4, 160.2, 986.6, 1.8, 0.95],
      [163, 989.4, 163.8, 990, 1.9, 1],
      [164.8, 991, 165.6, 991.9, 1.7, 0.95],
      [169, 994.4, 170.8, 996.2, 1.5, 0.75],
      [173.4, 997.6, 174.4, 998, 1.9, 1],
      [176.8, 999.4, 178.4, 997.4, 1.3, 0.55],
    ],
    pkt('149,970.8,2 152.4,976.2,2.4 156.6,981.8,2.4 161.6,988.4,2.4 158.8,982.6,1.6 166.8,989.4,1.8 167.4,993.4,2.4 172,997.4,2 175.4,996.4,1.8'),
    '#cbc8d8',
  );
  naht(
    pkt('491.4,961.6 488.6,967.4 484.6,973.4 480,979.2 473.6,986 470,988.6'),
    [
      [493, 956.8, 493, 958.4, 1.7, 1],
      [492.4, 960, 492, 961, 1.7, 0.6],
      [489.6, 961.4, 490, 962.2, 2, 1],
      [490.4, 964.4, 489.8, 966.2, 1.6, 0.85],
      [486.8, 970, 484.9, 973, 1.8, 0.75],
      [482.5, 975.2, 481, 978.2, 1.8, 0.8],
      [477.6, 982, 474.8, 984.8, 1.8, 0.85],
      [473.4, 986.6, 471.8, 987, 1.2, 0.4],
      [470.4, 988.2, 469.6, 989, 1.4, 0.4],
      [461.2, 989.4, 462.4, 991.2, 1.7, 0.6],
    ],
    pkt(
      '491.3,962.9,1.7 488.6,967.7,2.3 484.2,972.2,1.7 487.2,973.2,1.4 480.2,977.2,2 483.4,977.8,2 479,980.4,2 473.8,983.4,1.6 477,985.2,1.6 494.8,958.6,1.8',
    ),
    '#e0dde8',
  );
};

// ---------- Airbag (Bezug 5.0 s) ----------
const airbag = (c) => {
  const p = pkt(
    `-60,1240! -40,1160 -14,1122 -0.4,1095 4,1087.4 8.4,1083! 14.5,1081.4 40.5,1070.4 70.1,1058.2 100,1048.4 120,1044.2 140,1042.6 170,1043 200,1045.6 230,1049 262,1051.2 275.4,1051.8 278,1054 291.4,1084.2! 320,1083.7 355,1082.9 382.4,1083! 385,1075 388,1068 395.4,1051.6! 430,1050.8 470,1051 500,1052.6 540,1055.6 570,1059.4 600,1061 621.9,1058.8 639.9,1054.8 647,1053.8 650.8,1055.2! 653.2,1052.8! 655.4,1055.6! 663.4,1064 669,1079 675,1099.6 679,1128 682.2,1154 680.4,1180 678.8,1200.1 673,1218.3 665.5,1234.5 655,1250.6 647.2,1277.1 634,1330 620,1400! 70,1400! 40,1330 16.8,1279.5 6.9,1258.6 -1.2,1243.9 -20,1222`,
  );
  strich(c, p, '#05050c', 5, { zu: true, blur: 1.6, a: 0.75 });
  fuell(c, p, '#b4b4c0');
  drin(c, p, () => {
    farbfeld(
      c,
      [-60, 0, 40, 90, 140, 190, 240, 290, 340, 390, 440, 500, 560, 620, 670, 700],
      [1040, 1062, 1076, 1090, 1104, 1120, 1136, 1154, 1176, 1200, 1226, 1250, 1274, 1400],
      `
      c1bfca c1bfca c9c8d2 c9c9cf cdccd2 d9d5d8 e2dee3 e4e0e6 e8e4e7 ece8e9 ece8eb e7e4e9 e6e4e9 e3dfe4 d7d4dc d7d4dc
      c1bfca c1bfca c9c8d2 c9c9cf cdccd2 d9d5d8 e2dee3 e4e0e6 e8e4e7 ece8e9 ece8eb e7e4e9 e6e4e9 e3dfe4 d7d4dc d7d4dc
      c1bfca c1bfca c2c0cc c1c2c7 c5c4ca d4cfd3 dddbde dfdfe2 e1dfe1 e4e0e0 e4dfe0 e0dcdf e1dce0 ddd8dc d3ced4 d3ced4
      b8b6c2 b8b6c2 bab8c5 b9b7c3 bcbac5 cdc8d0 d2d2d8 d4d5d9 d8d6dd ddd8e2 dad5de d4d3d9 d3ced5 d0cbd0 c6c0cb c6c0cb
      aeacb8 aeacb8 afadba acaab7 b0aebc bbbac7 c6c5d1 c7c7cd cac8d1 cdc9d6 cbc9d4 c6c5ce c7c1cb c4bfc8 b9b3be b9b3be
      9da4b4 9da4b4 9ea2b4 9d9db0 9da0b3 acabbb b7b6c8 b6b8c9 cbcad4 b6bacf b7b9c9 b2b4c3 afb0c0 aaaaba 9c9cb0 9c9cb0
      9298b2 9298b2 8f95b0 8d92aa 8c93ab 9799b2 a0a7c4 a7adc8 a8aec7 a9b0c9 a5b0c4 9da7bb 969eb4 9698af 8f94ab 8f94ab
      8e95a8 8e95a8 8d92af 8a91a9 8b91a9 9298af 9ca2bd a4a9c2 a5acc1 a4acc5 a1a8c2 99a0bb 9296b1 9192ae 8b8ca8 8b8ca8
      8a91a5 8a91a5 898fa3 878ea2 898fa4 9096ae 999fb9 9ea4bc a1a6bf 9fa5be 9ca2bd 939ab4 8a8da8 8989a5 84859b 84859b
      82899b 82899b 82899b 818898 848c9a 8b93a1 9299ab 969db1 99a0b2 979eb1 949ab0 8a90aa 80849b 7d7e93 7b7c91 7b7c91
      7e8092 7e8092 7b8292 7d8191 7d8493 848c9b 8a92a0 8f94a5 9394a7 8e95a8 8890a3 7f8698 757789 737486 737082 737082
      7b7a86 7b7a86 797a89 7b7b8d 7c7f8b 818593 878a99 8b8ea1 8e90a2 8990a1 858c9c 767e8d 6c6e7f 6e6f81 6b6e7b 6b6e7b
      82868d 82868d 7b7c89 7d7d8e 828293 888a9a 9092a1 9294a6 9199ab 9097aa 8b92a4 7c8494 707487 717284 71697b 71697b
      82868d 82868d 7b7c89 7d7d8e 828293 888a9a 9092a1 9294a6 9199ab 9097aa 8b92a4 7c8494 707487 717284 71697b 71697b`,
    );
    // Tuch: kaum sichtbare, breite Wellen
    const R = rng(21);
    for (let i = 0; i < 46; i++)
      fleck(c, R() * 690, 1050 + R() * 230, 24 + R() * 46, 8 + R() * 20, ['#ffffff', '#5a6078', '#b8a8b8', '#a0b0b8'][i % 4], 0.035 + R() * 0.035);
    // heller Zipfel unter dem Ausschnitt
    const zi = pkt(
      '287,1076! 291.4,1083.4 296,1091 301.4,1100.4 307,1109 313.4,1116.6 320,1122 329,1125 340,1125.6 350.4,1124! 358,1115.8 366,1106.4 372.6,1097.6 378,1089 382.6,1080 388,1068!',
    );
    fuell(c, zi, senk(c, { 1078: '#eceaea', 1090: '#e6e4e4', 1104: '#dddcde', 1116: '#d5d5d9', 1126: '#cfd0d8' }), { blur: 1.3 });
    drin(c, zi, () => {
      fleck(c, 306, 1092, 14, 10, '#eedfe2', 0.6);
      fleck(c, 336, 1094, 20, 12, '#e2e4da', 0.5);
      fleck(c, 366, 1104, 16, 14, '#dcdbe4', 0.6);
    });
    // Lichtkante
    strich(c, p.slice(3, 38), '#ffffff', 2, { blur: 0.5, a: 0.85 });
    strich(c, p.slice(38, 53), '#fffaff', 2.4, { blur: 0.4 });
    // Schlitz in der Naht rechts
    for (const [s, w, f] of [
      ['662.4,1067.6 664.8,1073 667,1080', 1.3, '#26242e'],
      ['667,1080 670.6,1092', 0.8, '#8f8b98'],
      ['672,1099 675,1114 676.6,1128', 1.4, '#1c1b26'],
      ['676.6,1128 679,1146 679.6,1158', 0.9, '#5a5866'],
      ['678.8,1160 678,1184 676.4,1199', 1, '#6a6878'],
    ])
      strich(c, pkt(s), f, w, { a: 0.85, blur: 0.35 });
    faeden(c, rng(2), pkt('677.6,1202 672,1217 664.6,1233 654.4,1249'), 22, 1.4, '#8f8c9a', { a: 0.6, w: 0.9, lang: 5, blur: 0.35 });
  });
  strich(c, pkt('-0.6,1095.6 3.8,1087.4 8.2,1083.2'), '#fbf9ff', 2, { blur: 0.4 });
  strich(c, p.slice(49, 62), '#fbf6fc', 0.9, { blur: 0.3 });
  strich(c, pkt('6.9,1258.6 -1.2,1243.9 -20,1222'), '#dcd8dc', 1.6, { blur: 0.4 });
};

// ---------- linke A-Saeule, Fenster und Tuer (Bezug 5.0 s) ----------
const tuer = (c) => {
  // Tuerverkleidung
  fuell(
    c,
    eck(pkt('-60,760 50,664 57,660 66,690 230,700 230,1330 -60,1330')),
    senk(c, { 660: '#383841', 720: '#2f3039', 780: '#30313b', 840: '#2f3039', 900: '#282a35', 960: '#232530', 1040: '#22242f', 1330: '#1f222d' }),
  );
  drin(c, rechteck(-60, 655, 230, 1330), () => {
    c.fillStyle = waag(c, { 48: 'rgba(28,32,40,0)', 78: 'rgba(28,34,42,.9)', 120: '#18202a' });
    mitBlur(c, 3, () => c.fillRect(40, 850, 200, 480));
    fuell(c, eck(pkt('58,660 120,660 120,860 84,850 74,790 68,745 62,700')), verlauf(c, [62, 720], [100, 740], ['#23232f', '#1b1f30', '#101a30']), {
      blur: 4,
    });
    // graue obere Verkleidung
    fuell(
      c,
      pkt('-60,770! 0,716! 57,660! 60,688 60,699 55.4,704 48.6,713 42,722.6 36.2,732 30,744 21.4,759 12,774.6 0,788 -60,830!'),
      verlauf(c, [10, 760], [58, 670], ['#4b4d51', '#484a4a', '#474a4d', '#3d3f45']),
      { blur: 2 },
    );
    strich(c, pkt('63,699 57,706 50,715 43.6,724 38,733.6 32,745'), '#241f2a', 5, { blur: 1.8, a: 0.8 });
    // Seitenteil ganz links
    fuell(
      c,
      pkt('-60,806! 1,808 5,818 7.4,834 10.8,862 10,910 8,950 7.6,985 12.2,1014 21.2,1040 30,1062 34,1080 34,1330! -60,1330!'),
      senk(c, { 790: '#4b4b4e', 850: '#54555c', 920: '#565960', 980: '#585864', 1050: '#58545f', 1200: '#4a4752' }),
      { blur: 0.8 },
    );
  });
  // Fensterrahmen
  fuell(
    c,
    eck(pkt('-60,750 -60,730 0,696 8,690 20,678 37,660 55,660 0,713')),
    verlauf(c, [0, 690], [14, 704], ['#1c1c24', '#1f2026', '#26272a', '#15151c']),
  );
  fuell(c, eck(pkt('-60,730 0,695.4 10,687 8,683 0,688 -60,722')), verlauf(c, [-2, 684], [4, 692], ['#e8ea8a', '#c4c0dc', '#a49cc4']), { blur: 0.8 });
  strich(c, pkt('-50,766 0,716.4 28,689.4 57,661'), '#08080c', 5, { blur: 0.5 });
  strich(c, pkt('-50,764 0.7,716.3 27.7,688.3 55.7,659.7'), '#fbfbfc', 2.2);
  // Blick durch das Seitenfenster
  fuell(c, eck(pkt('-60,560 -60,740 0,688 18,678 37,660.6 0,620')), '#eef0ee', { blur: 0.3 });
  fuell(c, eck(pkt('22,653 27,651 37,660.6 28,670 20,676')), '#e8ee3c', { blur: 0.5 });
  fuell(c, eck(pkt('18,640 26,646 32,652 24,652')), '#a9a9ac', { blur: 0.6 });
  // Aussenspiegel
  const sp = pkt('-60,600! -20,622 0.2,629 7.3,629.6 14.8,635.3 21.2,644.5 23.6,655.9 21.6,667.2 14.1,677.1 8,682.6 0,684 -60,690!');
  fuell(c, sp, verlauf(c, [2, 632], [12, 684], ['#3f4040', '#2a2b28', '#1a1a14', '#141106']), { blur: 0.5 });
  // weisse A-Saeule
  strich(c, pkt('-60,548! 0,615.4 20,639.6 38,660.6'), '#09090c', 6.4, { kappe: 'butt' });
  const as = eck(
    pkt(
      '-60,480 3.4,566.3 27,599 50.6,631.7 57.6,641.3 64.1,650.6 56.7,657.6 49.7,662.6 44.8,666.9 41.8,665.9 39.2,663.5 41.9,660.6 20.8,636 0.8,611.7 -60,543',
    ),
  );
  fuell(c, as, verlauf(c, [8, 620], [40, 600], ['#f6f6f4', '#f9f8f4', '#f8f3ec', '#f3ebe6']));
  drin(c, as, () => fuell(c, pkt('30,660 48,636 70,640 60,670'), '#efe6ea', { blur: 5, a: 0.8 }));
  strich(c, pkt('51,662 45,667 36,676'), '#08080a', 2.4, { blur: 0.4 });
  // Dreieck zwischen Saeule und Armaturenbrett: hier scheint die Haube durch
  c.globalCompositeOperation = 'destination-out';
  fuell(c, eck(pkt('56.9,659.4 65.1,652.2 72,640 129.9,620 121.1,661.3 84.3,675.1 75.3,691 64.3,699.5 60.5,684.1')), '#000');
  c.globalCompositeOperation = 'source-over';
  strich(c, pkt('57,660.6 60.6,682 63.6,700.6'), '#16151c', 1.4, { blur: 0.4 });
  strich(c, pkt('64,700.8 70,696.4 77,689'), '#0a0a10', 2.6, { blur: 0.5 });
  strich(c, pkt('73,694 69,712 67,730 66.6,744'), '#07070f', 3, { blur: 0.8 });
};

// ---------- Bewegung: Bildecken je Ebene (gemessen), Reihenfolge ol, or, ul, ur ----------
export const ZEIT = [4.7333, 4.9667, 5.1, 5.2333, 5.3667, 5.5, 5.6333, 5.7667, 5.9, 6.0333, 6.1333, 6.2333, 6.3333, 6.4333, 6.5667];
// prettier-ignore
const SPUR = {
  haube: { box: [0, 545, 720, 690], k: [
    [96.4, 525.1, 641.4, 509.0, 92.2, 613.3, 743.0, 618.5],
    [80.4, 526.9, 651.4, 515.8, 77.7, 626.5, 717.2, 629.9],
    [71.2, 527.9, 657.2, 519.7, 69.4, 634.1, 702.5, 636.5],
    [63.4, 531.0, 664.7, 523.6, 61.6, 641.7, 704.6, 644.0],
    [55.0, 534.5, 672.5, 527.3, 53.9, 649.2, 707.1, 651.2],
    [46.7, 537.7, 681.4, 530.8, 45.4, 656.4, 713.1, 658.3],
    [38.0, 539.9, 687.4, 534.3, 36.8, 663.6, 712.9, 665.2],
    [28.5, 541.8, 696.4, 537.3, 27.7, 670.6, 714.1, 671.7],
    [19.0, 543.3, 705.1, 540.3, 18.4, 677.4, 717.2, 678.3],
    [9.7, 544.7, 712.7, 542.8, 9.0, 683.9, 721.8, 684.6],
    [3.0, 544.8, 717.1, 544.5, 3.1, 687.9, 717.4, 687.9],
    [-1.5, 545.4, 721.4, 545.6, -1.4, 690.8, 721.0, 690.7],
    [-4.5, 545.3, 724.4, 546.0, -4.3, 692.7, 722.2, 692.6],
    [-6.2, 545.2, 725.2, 546.3, -5.6, 693.7, 720.0, 693.4],
    [-6.4, 545.2, 725.2, 546.3, -5.9, 693.9, 719.0, 693.4],
  ] },
  oben: { box: [15, 680, 548, 760], k: [
    [89.4, 607.1, 515.1, 606.9, 93.9, 671.7, 531.6, 669.7],
    [79.0, 619.2, 519.7, 618.7, 82.2, 685.8, 529.4, 683.6],
    [73.1, 626.1, 522.4, 625.4, 75.6, 693.8, 528.2, 691.6],
    [66.1, 633.5, 525.5, 633.0, 68.8, 702.4, 527.0, 700.4],
    [59.9, 640.9, 529.1, 640.7, 61.6, 710.4, 529.4, 709.4],
    [52.4, 648.0, 532.2, 647.9, 54.2, 718.9, 531.3, 718.1],
    [45.5, 654.8, 535.4, 654.8, 46.4, 727.5, 534.4, 727.0],
    [38.1, 661.4, 538.2, 661.4, 38.4, 736.3, 537.2, 735.7],
    [30.3, 668.0, 541.7, 668.1, 30.6, 744.4, 540.1, 744.2],
    [22.7, 674.1, 544.7, 674.1, 22.3, 752.9, 545.5, 752.7],
    [17.8, 677.9, 546.9, 677.9, 17.4, 757.6, 545.6, 757.4],
    [14.1, 680.7, 548.4, 680.7, 13.7, 761.2, 548.4, 761.3],
    [11.8, 682.5, 549.3, 682.6, 10.9, 763.7, 550.4, 763.9],
    [10.5, 683.4, 549.9, 683.6, 9.9, 764.6, 550.1, 764.9],
    [10.2, 683.6, 550.1, 683.7, 9.7, 764.8, 549.8, 765.0],
  ] },
  front: { box: [12, 765, 719, 1190], k: [
    [99.2, 666.5, 653.0, 670.1, 78.0, 1009.9, 647.0, 1012.6],
    [86.7, 682.3, 662.3, 685.3, 68.4, 1037.4, 658.3, 1040.2],
    [79.5, 691.4, 667.6, 694.0, 63.0, 1053.2, 664.7, 1056.0],
    [71.7, 701.0, 673.6, 703.3, 56.9, 1070.5, 671.4, 1073.1],
    [63.8, 710.6, 679.8, 712.7, 49.9, 1087.9, 678.2, 1090.3],
    [55.7, 720.1, 686.2, 721.8, 44.0, 1105.2, 684.8, 1107.2],
    [47.3, 729.4, 692.7, 730.9, 37.1, 1122.6, 691.6, 1124.3],
    [38.6, 738.7, 699.1, 739.9, 30.5, 1139.9, 698.7, 1141.3],
    [30.0, 748.0, 705.8, 748.8, 23.1, 1157.5, 705.8, 1158.4],
    [20.9, 756.8, 712.5, 757.3, 16.7, 1174.4, 712.6, 1174.9],
    [15.2, 762.2, 716.9, 762.4, 13.2, 1184.6, 716.8, 1184.9],
    [10.9, 766.2, 719.9, 766.2, 10.7, 1192.3, 720.0, 1192.4],
    [8.3, 769.1, 722.0, 768.8, 7.9, 1197.5, 722.6, 1197.8],
    [6.6, 770.4, 723.2, 770.0, 7.4, 1199.8, 723.4, 1200.0],
    [6.6, 770.6, 723.3, 770.2, 7.1, 1200.1, 723.7, 1200.5],
  ] },
  schirm: { box: [548, 600, 719, 742], k: [
    [518.1, 538.9, 655.2, 539.4, 516.8, 652.4, 653.9, 652.9],
    [522.4, 549.4, 664.4, 549.7, 521.3, 666.8, 663.3, 667.2],
    [524.8, 555.4, 669.7, 555.7, 523.8, 675.1, 668.7, 675.4],
    [527.7, 561.7, 675.4, 562.0, 526.8, 684.0, 674.5, 684.3],
    [530.3, 567.8, 681.4, 568.1, 529.6, 692.7, 680.7, 693.0],
    [533.0, 573.7, 687.4, 574.0, 532.6, 701.4, 687.0, 701.6],
    [536.1, 579.4, 693.6, 579.5, 535.6, 710.0, 693.2, 710.1],
    [539.1, 585.0, 699.9, 585.2, 538.7, 718.3, 699.5, 718.5],
    [542.0, 590.3, 706.5, 590.4, 541.7, 726.6, 706.1, 726.7],
    [545.1, 595.4, 712.8, 595.4, 545.0, 734.6, 712.7, 734.7],
    [546.8, 598.4, 716.9, 598.4, 546.8, 739.5, 716.9, 739.5],
    [548.3, 600.6, 719.9, 600.6, 548.4, 743.0, 720.0, 743.0],
    [549.3, 602.0, 721.9, 602.0, 549.4, 745.4, 722.0, 745.4],
    [549.4, 602.7, 723.1, 602.7, 549.6, 746.6, 723.3, 746.6],
    [549.4, 602.8, 723.2, 602.8, 549.6, 746.8, 723.4, 746.7],
  ] },
  cluster: { box: [112, 712, 508, 920], k: [
    [170.2, 625.2, 485.6, 626.8, 172.9, 787.9, 484.1, 790.8],
    [162.0, 639.1, 489.1, 640.6, 164.1, 808.5, 487.1, 810.8],
    [157.2, 647.0, 491.2, 648.5, 159.1, 820.2, 488.9, 822.2],
    [152.1, 655.7, 493.1, 657.0, 153.6, 833.0, 491.4, 834.9],
    [146.6, 664.2, 495.2, 665.3, 148.2, 845.6, 493.6, 847.2],
    [141.1, 672.5, 497.3, 673.5, 142.3, 858.4, 496.0, 859.7],
    [135.5, 680.8, 499.5, 681.6, 136.4, 871.0, 498.4, 872.1],
    [129.7, 689.0, 501.6, 689.6, 130.4, 883.5, 500.8, 884.4],
    [123.8, 697.1, 503.7, 697.4, 124.3, 896.2, 503.4, 896.8],
    [117.8, 704.8, 505.9, 705.0, 118.0, 908.5, 505.7, 908.8],
    [114.0, 709.6, 507.3, 709.6, 114.1, 916.0, 507.2, 916.1],
    [111.2, 713.1, 508.3, 712.9, 111.2, 921.6, 508.4, 921.6],
    [109.3, 715.4, 509.0, 715.2, 109.2, 925.4, 509.2, 925.3],
    [108.3, 716.6, 509.4, 716.3, 108.3, 927.2, 509.7, 927.2],
    [108.3, 716.7, 509.3, 716.4, 108.1, 927.6, 509.7, 927.4],
  ] },
  nabe: { box: [245, 990, 405, 1130], k: [
    [284.3, 852.9, 414.7, 857.9, 270.4, 934.9, 400.7, 940.0],
    [274.1, 865.7, 406.6, 869.0, 270.3, 966.5, 402.8, 969.9],
    [268.2, 873.0, 402.0, 875.4, 270.2, 984.6, 404.0, 987.0],
    [265.6, 888.1, 402.3, 889.5, 267.4, 1003.0, 404.0, 1004.4],
    [263.2, 902.9, 402.9, 904.2, 264.3, 1021.0, 403.9, 1022.4],
    [260.4, 918.8, 403.3, 919.9, 261.1, 1038.7, 404.0, 1039.7],
    [257.5, 935.0, 403.8, 936.0, 258.1, 1056.2, 404.4, 1057.2],
    [254.4, 949.2, 404.2, 950.0, 254.9, 1075.0, 404.7, 1075.8],
    [251.2, 963.2, 404.5, 963.9, 251.4, 1093.8, 404.7, 1094.5],
    [248.2, 977.0, 404.8, 977.3, 248.2, 1112.5, 404.8, 1112.8],
    [246.3, 985.5, 405.0, 985.7, 246.1, 1123.9, 404.9, 1124.1],
    [244.6, 991.7, 405.1, 991.8, 244.6, 1132.6, 405.0, 1132.6],
    [243.8, 995.9, 405.3, 995.9, 243.5, 1138.3, 405.0, 1138.3],
    [243.4, 998.0, 405.4, 998.0, 242.9, 1141.2, 404.9, 1141.2],
    [243.3, 998.2, 405.4, 998.3, 242.8, 1141.5, 404.9, 1141.6],
  ] },
  airbag: { box: [0, 1010, 720, 1279], k: [
    [17.7, 975.1, 705.2, 976.0, 16.7, 1228.9, 704.2, 1229.7],
    [2.1, 1005.9, 718.2, 1006.0, 2.0, 1273.1, 718.2, 1273.1],
    [-6.8, 1023.5, 725.7, 1023.2, -6.4, 1298.3, 726.1, 1298.0],
    [-16.6, 1042.8, 733.7, 1041.9, -15.2, 1325.8, 735.1, 1324.9],
    [-26.5, 1062.1, 741.9, 1060.5, -24.5, 1354.3, 743.9, 1352.7],
    [-36.6, 1081.5, 750.4, 1079.3, -34.3, 1383.7, 752.7, 1381.5],
    [-46.8, 1101.1, 758.9, 1098.1, -44.0, 1412.9, 761.7, 1409.9],
    [-57.0, 1120.8, 767.6, 1117.1, -54.6, 1442.4, 770.0, 1438.7],
    [-67.5, 1140.7, 776.3, 1136.2, -64.9, 1472.2, 778.9, 1467.7],
    [-78.0, 1160.3, 785.2, 1154.8, -75.1, 1502.1, 788.1, 1496.7],
    [-84.7, 1172.4, 790.8, 1166.4, -81.8, 1520.2, 793.7, 1514.2],
    [-89.8, 1181.6, 795.2, 1175.1, -86.8, 1533.6, 798.2, 1527.2],
    [-93.6, 1186.6, 798.4, 1179.0, -89.6, 1552.4, 802.3, 1544.8],
    [-95.3, 1189.3, 799.8, 1181.3, -90.9, 1560.1, 804.2, 1552.1],
    [-95.6, 1189.6, 800.1, 1181.6, -91.4, 1560.7, 804.3, 1552.6],
  ] },
  himmel: { box: [0, 100, 720, 190], k: [
    [77.8, 43.8, 642.2, 43.4, 77.8, 133.8, 642.2, 133.4],
    [66.7, 53.6, 653.3, 54.3, 66.7, 143.6, 653.3, 144.3],
    [60.4, 59.2, 659.6, 60.5, 60.4, 149.2, 659.6, 150.5],
    [53.3, 65.1, 666.7, 66.4, 53.3, 155.1, 666.7, 156.4],
    [46.1, 70.8, 673.9, 72.0, 46.1, 160.8, 673.9, 162.0],
    [38.8, 76.4, 681.2, 77.2, 38.8, 166.4, 681.2, 167.2],
    [31.2, 81.6, 688.8, 82.2, 31.2, 171.6, 688.8, 172.2],
    [23.5, 86.5, 696.5, 87.2, 23.5, 176.5, 696.5, 177.2],
    [15.7, 91.3, 704.3, 91.8, 15.7, 181.3, 704.3, 181.8],
    [7.6, 95.9, 712.4, 96.0, 7.6, 185.9, 712.4, 186.0],
    [2.5, 98.6, 717.5, 98.5, 2.5, 188.6, 717.5, 188.5],
    [-1.2, 100.5, 721.2, 100.5, -1.2, 190.5, 721.2, 190.5],
    [-3.6, 101.7, 723.6, 101.9, -3.6, 191.7, 723.6, 191.9],
    [-5.1, 102.3, 725.1, 102.4, -5.1, 192.3, 725.1, 192.4],
    [-5.2, 102.6, 725.2, 102.4, -5.2, 192.6, 725.2, 192.4],
  ] },
  leiste: { box: [0, 122, 720, 212], k: [
    [0.0, 93.7, 720.0, 99.2, 0.0, 183.7, 720.0, 189.2],
    [0.0, 99.7, 720.0, 104.4, 0.0, 189.7, 720.0, 194.4],
    [0.0, 103.2, 720.0, 107.3, 0.0, 193.2, 720.0, 197.3],
    [0.0, 106.9, 720.0, 110.6, 0.0, 196.9, 720.0, 200.6],
    [0.0, 110.0, 720.0, 113.0, 0.0, 200.0, 720.0, 203.0],
    [0.0, 112.6, 720.0, 115.6, 0.0, 202.6, 720.0, 205.6],
    [0.0, 115.1, 720.0, 117.5, 0.0, 205.1, 720.0, 207.5],
    [0.0, 117.3, 720.0, 119.1, 0.0, 207.3, 720.0, 209.1],
    [0.0, 119.3, 720.0, 120.3, 0.0, 209.3, 720.0, 210.3],
    [0.0, 120.6, 720.0, 121.5, 0.0, 210.6, 720.0, 211.5],
    [0.0, 121.3, 720.0, 122.1, 0.0, 211.3, 720.0, 212.1],
    [0.0, 122.0, 720.0, 122.1, 0.0, 212.0, 720.0, 212.1],
    [0.0, 122.6, 720.0, 122.4, 0.0, 212.6, 720.0, 212.4],
    [0.0, 122.6, 720.0, 122.6, 0.0, 212.6, 720.0, 212.6],
    [0.0, 122.6, 720.0, 122.6, 0.0, 212.6, 720.0, 212.6],
  ] },
  saeule: { box: [0, 565, 75, 735], k: [
    [16.6, 551.8, 89.2, 552.5, 15.0, 716.3, 87.7, 717.0],
    [2.0, 563.4, 76.8, 563.4, 1.6, 732.9, 76.4, 732.9],
    [-6.3, 570.1, 69.8, 569.7, -6.0, 742.3, 70.0, 741.9],
    [-15.4, 576.7, 62.4, 575.7, -15.1, 753.1, 62.7, 752.1],
    [-24.8, 583.3, 54.8, 581.3, -24.3, 764.0, 55.2, 762.0],
    [-34.3, 590.3, 47.0, 586.8, -33.8, 775.0, 47.6, 771.5],
    [-44.4, 597.6, 39.5, 592.4, -44.1, 786.1, 39.8, 780.9],
    [-56.8, 605.8, 32.9, 596.3, -57.5, 799.5, 32.1, 790.0],
    [-68.1, 613.2, 25.4, 601.1, -69.4, 811.3, 24.1, 799.2],
    [-79.8, 620.4, 17.7, 605.8, -81.8, 822.6, 15.7, 808.0],
    [-87.5, 624.7, 12.6, 608.6, -89.8, 829.5, 10.2, 813.3],
    [-93.1, 628.0, 8.9, 610.7, -95.7, 834.6, 6.3, 817.3],
    [-96.3, 630.3, 6.8, 612.2, -99.1, 838.2, 4.0, 820.1],
    [-98.8, 631.3, 5.1, 612.8, -101.7, 839.9, 2.2, 821.4],
    [-98.5, 631.5, 5.3, 613.0, -101.4, 840.2, 2.4, 821.6],
  ] },
  kranz: { box: [50, 905, 590, 1215], k: [
    [124.0, 760.5, 560.9, 778.0, 125.5, 1000.5, 544.2, 1019.5],
    [112.9, 784.2, 561.9, 796.1, 114.5, 1033.8, 551.2, 1045.6],
    [106.5, 797.8, 562.5, 806.4, 108.2, 1052.8, 555.3, 1060.6],
    [97.7, 814.9, 561.4, 816.0, 101.7, 1074.4, 560.0, 1073.8],
    [91.4, 828.5, 564.5, 828.4, 94.6, 1094.5, 564.3, 1092.9],
    [83.5, 837.8, 579.7, 847.6, 89.0, 1110.1, 566.4, 1121.1],
    [76.8, 849.9, 584.3, 861.6, 81.6, 1129.5, 570.5, 1141.8],
    [69.7, 862.9, 588.4, 874.1, 74.3, 1150.1, 574.8, 1161.6],
    [63.6, 879.0, 584.9, 882.1, 65.4, 1174.3, 581.0, 1177.9],
    [56.6, 892.5, 587.1, 893.6, 57.5, 1195.8, 585.7, 1197.0],
    [52.1, 900.7, 588.4, 900.9, 52.5, 1208.8, 588.5, 1208.5],
    [48.8, 906.8, 590.5, 906.8, 49.2, 1217.1, 590.6, 1217.0],
    [46.5, 910.6, 591.7, 910.8, 46.7, 1223.5, 592.0, 1223.4],
    [45.1, 912.6, 592.3, 912.6, 45.7, 1226.6, 592.7, 1226.2],
    [45.1, 913.0, 592.5, 912.8, 45.4, 1226.9, 592.8, 1226.8],
  ] },
  speichen: { box: [100, 1090, 550, 1270], k: [
    [164.0, 910.7, 515.7, 913.6, 162.5, 1046.5, 514.2, 1049.3],
    [154.7, 938.1, 520.4, 940.6, 154.1, 1079.6, 519.7, 1082.0],
    [149.4, 953.8, 523.0, 956.0, 149.3, 1098.5, 522.9, 1100.7],
    [143.4, 970.7, 526.2, 972.7, 143.6, 1119.7, 526.3, 1121.7],
    [137.6, 987.7, 529.6, 989.5, 137.5, 1141.1, 529.5, 1142.9],
    [131.6, 1004.8, 533.0, 1006.3, 131.4, 1162.6, 532.8, 1164.1],
    [125.4, 1022.1, 536.5, 1023.4, 125.2, 1184.1, 536.3, 1185.4],
    [119.2, 1039.3, 540.0, 1040.3, 118.8, 1206.0, 539.6, 1206.9],
    [112.9, 1056.8, 543.7, 1057.4, 112.1, 1227.9, 542.8, 1228.6],
    [106.3, 1074.0, 546.9, 1074.3, 105.9, 1249.5, 546.5, 1249.7],
    [102.1, 1084.5, 548.9, 1084.6, 102.2, 1262.8, 548.9, 1262.9],
    [99.2, 1092.4, 550.6, 1092.4, 99.0, 1272.8, 550.3, 1272.9],
    [97.0, 1097.6, 551.5, 1097.5, 97.1, 1279.6, 551.6, 1279.5],
    [96.0, 1100.3, 552.0, 1100.1, 96.1, 1282.9, 552.1, 1282.6],
    [96.0, 1100.5, 552.2, 1100.3, 95.9, 1283.4, 552.1, 1283.2],
  ] },
  blende: { box: [68, 683, 160, 749], k: [
    [83.6, 665.4, 170.2, 665.7, 79.9, 727.5, 166.5, 727.9],
    [70.2, 680.8, 161.5, 681.0, 69.0, 746.2, 160.3, 746.5],
    [62.5, 689.5, 156.5, 689.8, 62.8, 756.9, 156.8, 757.2],
    [54.2, 699.2, 150.2, 699.1, 55.7, 768.1, 151.7, 768.1],
    [47.1, 708.4, 145.4, 708.1, 47.6, 778.9, 145.9, 778.7],
    [39.2, 717.3, 140.2, 717.4, 39.7, 789.8, 140.7, 789.9],
    [31.6, 726.2, 135.4, 726.4, 31.2, 800.6, 135.0, 800.9],
    [23.5, 735.5, 129.5, 735.1, 22.9, 811.5, 128.8, 811.2],
    [14.9, 744.0, 123.8, 744.0, 14.2, 822.2, 123.2, 822.2],
    [6.0, 752.7, 117.7, 752.8, 5.9, 832.8, 117.6, 833.0],
    [-0.0, 758.0, 113.2, 758.3, 0.7, 839.2, 113.8, 839.6],
    [-4.5, 762.0, 109.9, 762.2, -3.5, 844.0, 110.8, 844.4],
    [-7.1, 764.8, 107.9, 765.0, -6.2, 847.2, 108.8, 847.6],
    [-8.9, 766.1, 106.6, 766.3, -7.7, 848.9, 107.7, 849.2],
    [-9.0, 766.3, 106.5, 766.5, -7.8, 849.0, 107.6, 849.4],
  ] },
  hinten: { box: [40, 1040, 140, 1230], k: [
    [116.8, 890.1, 195.6, 893.5, 117.9, 1034.2, 194.7, 1037.7],
    [105.4, 914.4, 187.5, 916.6, 106.5, 1065.4, 187.2, 1067.5],
    [98.9, 927.2, 182.8, 928.7, 100.0, 1082.0, 182.9, 1083.4],
    [90.9, 943.1, 176.8, 943.2, 93.4, 1101.3, 178.6, 1101.2],
    [84.0, 959.1, 171.8, 958.9, 86.0, 1121.6, 173.4, 1121.2],
    [77.0, 972.8, 166.9, 974.7, 80.5, 1136.6, 168.3, 1138.6],
    [69.7, 986.3, 161.9, 988.5, 72.8, 1154.6, 162.9, 1156.8],
    [62.3, 1000.8, 156.7, 1002.9, 65.3, 1173.8, 157.6, 1175.9],
    [54.8, 1015.6, 150.7, 1016.2, 56.0, 1195.6, 151.2, 1196.3],
    [47.2, 1028.8, 145.2, 1029.0, 47.8, 1214.3, 145.5, 1214.5],
    [42.3, 1036.5, 141.8, 1036.5, 42.6, 1225.3, 142.0, 1225.2],
    [38.9, 1042.0, 139.3, 1042.0, 39.2, 1232.1, 139.5, 1232.1],
    [36.5, 1046.8, 137.5, 1046.9, 36.6, 1238.6, 137.7, 1238.6],
    [35.2, 1049.4, 136.6, 1049.3, 35.6, 1241.8, 137.0, 1241.7],
    [35.1, 1049.7, 136.4, 1049.7, 35.3, 1242.1, 136.6, 1242.1],
  ] },
};

// Homographie (4 Punktpaare) als Spaltenmatrix
function homographie([x0, y0, x1, y1], z) {
  const s = [
      [x0, y0],
      [x1, y0],
      [x0, y1],
      [x1, y1],
    ],
    A = [];
  s.forEach(([x, y], i) => {
    const X = z[i * 2],
      Y = z[i * 2 + 1];
    A.push([x, y, 1, 0, 0, 0, -X * x, -X * y, X], [0, 0, 0, x, y, 1, -Y * x, -Y * y, Y]);
  });
  for (let i = 0; i < 8; i++) {
    let p = i;
    for (let j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
    [A[i], A[p]] = [A[p], A[i]];
    for (let j = 0; j < 8; j++) {
      if (j === i) continue;
      const f = A[j][i] / A[i][i];
      for (let k = i; k < 9; k++) A[j][k] -= f * A[i][k];
    }
  }
  return A.map((r, i) => r[8] / r[i]);
}
function spurBei(k, t) {
  const Z = ZEIT,
    n = Z.length;
  let i = 0;
  while (i < n - 2 && t > Z[i + 1]) i++;
  const h = Z[i + 1] - Z[i],
    u = t >= Z[n - 1] ? 1 : Math.max(0, (t - Z[i]) / h),
    u2 = u * u,
    u3 = u2 * u;
  return k[i].map((a, j) => {
    const b = k[i + 1][j],
      ma = i ? ((b - k[i - 1][j]) / (Z[i + 1] - Z[i - 1])) * h : b - a,
      mb = i < n - 2 ? ((k[i + 2][j] - a) / (Z[i + 2] - Z[i])) * h : 0;
    return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * ma + (-2 * u3 + 3 * u2) * b + (u3 - u2) * mb;
  });
}

// Restwege gegenueber der Spur (Tiefenversatz, Auslauf der Ueberblendung): [dx, dy] in Bezugskoordinaten an den Bildern WEGBILD
export const WEGBILD = [143, 145, 146, 147, 148, 149, 157, 165, 177, 187, 200];
const weg = (text) =>
  text
    .trim()
    .split(/\s+/)
    .map((p) => p.split(',').map(Number));
const WEG = {
  schirm: weg('1.6,3.8 1,2 .6,1.3 .2,.8 -.1,.3 -.3,0 -.4,-.1 -.4,-.1 -.3,-.1 -.4,-.1 -.3,-.1'),
  instrumente: weg('-.8,5.2 -.5,3.1 -.3,2.1 -.2,1.2 -.1,.6 -.1,.1 -.1,0 -.1,0 -.1,0 -.1,0 -.1,0'),
  vorn: weg('1.6,6.4 1,3.8 .6,2.7 .3,1.6 .1,.9 -.1,.4 -.1,.3 -.2,.2 -.1,.2 -.1,.2 -.2,.2'),
  spalt: weg('14,7 12,5 10.6,3.6 9.2,2.6 8,1.9 7.4,1.4 5.6,1.2 4.4,1.2 2.5,1.2 .5,1.2 0,1.2'),
  kranz: weg('0,7 .2,4.6 .3,3.4 .5,2.2 .6,1.1 .7,.3 .7,.2 .7,.1 .7,.1 .7,.2 .7,.3'),
  speichen: weg('-.4,8 -.4,4.9 -.4,3.5 -.3,1.9 -.3,.7 -.2,-.2 -.2,-.1 -.1,-.1 -.1,0 -.1,-.1 -.2,-.1'),
  kappe: weg('0,8 0,4.5 0,3 0,1.2 0,-.2 0,-.8 0,-.6 0,-.5 0,-.4 0,-.2 0,-.1'),
  kasten: weg('0,8 0,4.5 0,3 0,1.2 0,-.2 0,-.6 0,-.2 -.2,0 -.2,.1 -.2,0 -.1,.1'),
  airbag: weg('0,7 .2,4.6 .2,3.3 .3,1.8 .3,.8 .2,.2 .1,0 0,0 0,0 .1,0 .2,0'),
  haube: weg('-1.4,4 -.9,2.6 -.6,1.9 -.3,1.3 -.3,.8 -.3,.5 -.2,.3 -.1,.3 0,.2 .2,.2 .2,.2'),
  oben: weg('-1.4,4.4 -.8,2.6 -.4,1.6 -.3,.9 -.3,.4 -.3,-.1 -.2,-.1 0,-.2 .1,-.2 0,-.1 .2,-.1'),
  blende: weg('-2.4,3.4 -1.9,2.4 -1.4,1.8 -1,1.4 -.7,.8 -.4,.5 -.4,.3 -.4,.4 -.5,.4 -.5,.3 -.5,.1'),
  tuer: weg('-1.4,3 -1,1.4 -.8,.8 -.5,.2 -.3,-.2 0,-.5 0,-.5 -.3,0 -.3,0 -.3,0 -.3,0'),
  himmel: weg('0,0 0,0 0,0 0,.3 0,.5 0,.5 -.1,.2 -.2,.3 -.2,.3 -.2,.1 0,.1'),
  leiste: weg('0,6 0,4.2 0,2.6 0,1.5 0,1.1 0,.8 0,.4 0,.3 0,.2 0,.2 0,.1'),
};
// Lichtwechsel: Farbfaktor [r, g, b] je Ebene an den Bildern LICHTBILD (Original gegen gemalte Farbe gemessen)
export const LICHTBILD = [149, 158, 168, 180, 192];
const LICHT = {
  leiste: weg('.907,.917,.931 .924,.933,.939 .951,.963,.962 .997,1.009,1.010 1.044,1.060,1.060'),
  himmel: weg('.981,.985,.986 .991,.996,.999 .998,1.002,1.006 1.005,1.008,1.014 1.007,1.007,1.009'),
  haube: weg('.992,.994,.993 .998,1.000,.999 1.001,1.001,1.001 1.002,1.002,1.002 1.000,1.000,1.000'),
  tuer: weg('1,1,1 1,1,1 .98,.98,.99 .95,.94,.97 .97,.93,.96'),
  vorn: weg('1.032,1.020,1.020 1.018,1.015,1.011 .998,1.009,1.004 .999,1.003,1.002 .996,.997,.999'),
  oben: weg('.993,.986,.977 .997,1.001,.997 .998,1.003,1.001 .999,1.003,1.002 .995,.999,.999'),
  blende: weg('.988,.990,.987 .989,.995,.993 .992,.997,.997 .993,.996,.998 .993,.994,.998'),
  schirm: weg('1.016,.997,.994 .984,.987,.992 1.005,.996,.996 1.016,1.003,.997 1.018,1.003,.990'),
  instrumente: weg('1.113,1.087,1.082 1.108,1.093,1.078 1.115,1.105,1.086 1.109,1.090,1.082 1.107,1.089,1.081'),
  speichen: weg('1.03,1.12,1.08 1.03,1.11,1.08 1.01,1.08,1.07 1.02,1.05,1.06 1.02,1.0,1.04'),
  kranz: weg('1.08,1.1,1.05 1.07,1.09,1.055 1.07,1.09,1.06 1.06,1.07,1.045 1.04,1.035,1.025'),
  airbag: weg('1.001,1.000,1.002 .968,.969,.973 .928,.929,.948 .888,.888,.917 .875,.869,.893'),
  kappe: weg('1.028,1.048,1.024 1.022,1.040,1.022 1.034,1.059,1.041 1.002,1.014,1.006 .980,.985,.992'),
  kasten: weg('1.050,1.030,.980 1.045,1.040,1.010 1.032,1.046,1.059 1.016,1.015,1.026 .985,.988,1.001'),
  hinten: weg('.97,.95,.92 .97,.95,.93 .94,.95,.98 .93,.94,.98 .9,.91,.97'),
};
// Zwischenwert einer solchen Reihe zur Zeit t
function reihe(w, bild, t) {
  const f = t * 30;
  let i = 0;
  while (i < bild.length - 2 && f > bild[i + 1]) i++;
  const u = Math.min(1, Math.max(0, (f - bild[i]) / (bild[i + 1] - bild[i])));
  return w[i].map((a, j) => mix(a, w[i + 1][j], u));
}

// Lichtsterne auf den Leuchtringen: Ort, Groesse, Staerke je Bild ab Bild 148 (0..9, gemessen; danach bleibt sie stehen)
const STERNE = [
  [154.2, 868.4, 1, '7327567887522227873214862227722677447766624242777'],
  [241.8, 776.4, 0.9, '1122971395338636962786279527855985565555557875787'],
  [363.6, 796, 1, '4422355522545554555556655544444545333363444444444'],
  [375, 773.4, 0.92, '0772191908080430804414404802670000070008001030344'],
  [385, 863.4, 0.9, '6665776664665664666665466477757777766676667577777'],
  [479.8, 835.6, 1, '5889677789987777778998777799986688878887988888878'],
  [201.4, 858.6, 0.75, '0000000000000000000000000000000000000000000000255'],
];
const stern = (x, y, r) => (c) => {
  const g = c.createRadialGradient(x, y, 0, x, y, 14 * r);
  for (const [q, a] of [
    [0, 0.97],
    [0.1, 0.86],
    [0.22, 0.64],
    [0.34, 0.42],
    [0.46, 0.23],
    [0.58, 0.12],
    [0.74, 0.05],
    [1, 0],
  ])
    g.addColorStop(q, `rgba(${Math.round(mix(222, 250, a))},${Math.round(mix(232, 252, a))},252,${a})`);
  c.fillStyle = g;
  c.fillRect(x - 15, y - 15, 30, 30);
  // kurze, weiche Strahlen
  for (const [w, l, a] of [
    [0.5, 9, 0.22],
    [2.1, 10, 0.26],
    [2.8, 7, 0.16],
  ]) {
    const [u, v] = [Math.cos(w) * l * r, Math.sin(w) * l * r];
    strich(
      c,
      [
        [x - u, y - v],
        [x + u, y + v],
      ],
      '#e6f0ff',
      1.6,
      { blur: 0.9, a },
    );
  }
};

// Glanzlicht am linken Bildschirmrahmen: schmaler Kern, nach rechts ausgefranst
const rahmenglanz = (c) => {
  fuell(c, pkt('554.8,637! 555.6,643 556.6,646 555.8,651 554.8,656.6! 553.8,651 553,647 553.8,642'), '#f4f7ff', { blur: 0.6 });
  fleck(c, 555, 647, 3, 4.6, '#ffffff', 1);
  fleck(c, 557.6, 647, 3.4, 4.6, '#c9d2f4', 0.75);
  const R = rng(5);
  for (let i = 0; i < 9; i++) {
    const x = 556.6 + i * 0.45,
      y = 643 + R() * 8;
    strich(
      c,
      [
        [x, y],
        [x + 0.6 + R(), y + 2 + R() * 2.4],
      ],
      i % 2 ? '#e3e8ff' : '#5a62a4',
      0.8,
      { blur: 0.4, a: 0.6 },
    );
  }
};

// ---------- Ebenen ----------
const EBENEN = [
  // Name, Malkasten, Aufloesung, Malfunktion, Spur, Staerke je Bild
  ['leiste', [-20, 60, 760, 180], 1.5, leiste, 'leiste'],
  ['himmel', [-130, -30, 980, 232], 1.2, himmel, 'himmel'],
  ['haube', [-90, 540, 930, 256], 1.8, haube, 'haube'],
  ['tuer', [-60, 480, 290, 850], 1.8, tuer, 'saeule'],
  ['vorn', [-60, 740, 920, 775], 1.8, vorn, 'front'],
  ['spalt', [8, 1000, 124, 334], 1.8, spalt, 'front'],
  ['oben', [0, 670, 840, 100], 2, oben, 'oben'],
  ['blende', [60, 676, 116, 82], 2.2, blende, 'blende'],
  ['kasten', [255, 985, 135, 100], 1.8, saeulenkasten, 'nabe'],
  ['schirm', [544, 600, 228, 148], 2.4, schirm, 'schirm'],
  ['sternrahmen', [548, 632, 18, 30], 4, rahmenglanz, 'schirm', '5111111114884320003945002955008851114471418126888'],
  ['instrumente', [104, 710, 412, 224], 2.6, instrumente, 'cluster'],
  ...STERNE.map(([x, y, r, z], i) => ['stern' + i, [x - 16, y - 16, 32, 32], 3, stern(x, y, r), 'cluster', z]),
  // kurzes Aufblitzen auf der mittleren Lamelle der rechten Duese
  ['sternduese', [733, 866, 32, 32], 3, stern(749, 882, 0.6), 'front', '0000600'],
  ['hinten', [28, 1084, 108, 156], 2, hinten, 'hinten'],
  ['speichen', [90, 1050, 470, 230], 2, speichen, 'speichen'],
  ['kranz', [36, 880, 560, 390], 1.8, kranz, 'kranz'],
  ['kappe', [244, 1068, 158, 56], 1.8, kappe, 'nabe'],
  ['airbag', [-60, 1030, 760, 370], 1.5, airbag, 'airbag'],
];
const VS = `uniform mat3 H; uniform vec4 K; varying vec2 u; varying vec3 r;
void main(){ u=uv; r=H*vec3(K.x+uv.x*K.z, K.y+(1.-uv.y)*K.w, 1.); gl_Position=vec4(r.x/360.-r.z, r.z-r.y/640., 0., r.z); }`;
// Die Farbkorrektur der Engine wird hier rueckwaerts gerechnet: gemalte Farbe = Farbe im fertigen Bild
const FS = `uniform sampler2D t; uniform float deck,sat,con,vig; uniform vec3 hell,lift; varying vec2 u; varying vec3 r;
const vec3 G=vec3(.3,.59,.11);
void main(){ vec4 a=texture2D(t,u); if(a.a<.004) discard; vec3 d=a.rgb/a.a*hell;
  vec2 v=vec2(r.x/r.z/720.-.5,.5-r.y/r.z/1280.); d/=1.-vig*smoothstep(.35,.85,length(v*vec2(.9,1.)));
  float L=dot(lift,G), l=(dot(d,G)-.5+.5*con-L)/(con-L);
  vec3 x=(d-.5-lift*(1.-l))/con+.5; x=clamp(l+(x-l)/sat,0.,1.);
  vec3 y=mix(x/12.92,pow((x+.055)/1.055,vec3(2.4)),step(.04045,x));
  y=mix(y,.75-log(max((1.-y)/.25,.08))/1.6,step(.75,y));
  gl_FragColor=vec4(min(y,1.55),a.a*deck); }`;
// Maske fuer den Linien-Durchgang der Engine: hinter dem Cockpit keine Tuschelinien
const FM = `uniform sampler2D t; varying vec2 u; void main(){ if(texture2D(t,u).a<.4) discard; gl_FragColor=vec4(0.,0.,-1.,.5); }`;
export function cockpit(look = {}) {
  const g = new THREE.PlaneGeometry(1, 1);
  return EBENEN.map(([name, K, s, fn, spur, staerke], i) => {
    const t = new THREE.CanvasTexture(leinwand(K, s, fn));
    t.colorSpace = THREE.NoColorSpace;
    t.premultiplyAlpha = true;
    t.anisotropy = 8;
    const H = { value: new THREE.Matrix3() },
      Kv = { value: new THREE.Vector4(...K) };
    const o = { side: THREE.DoubleSide, depthTest: false, depthWrite: false };
    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        transparent: true,
        ...o,
        uniforms: {
          t: { value: t },
          H,
          K: Kv,
          hell: { value: new THREE.Vector3(1, 1, 1) },
          deck: { value: 1 },
          sat: { value: look.sat ?? 1.16 },
          con: { value: look.con ?? 1.08 },
          vig: { value: look.vig ?? 0.28 },
          lift: { value: new THREE.Vector3(...(look.lift ?? [0, 0, 0.02])) },
        },
      }),
    );
    m.name = name;
    m.renderOrder = 30 + i;
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = false;
    m.userData = {
      kind: 'figure',
      idm: new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FM, ...o, uniforms: { t: { value: t }, H, K: Kv } }),
      spur: SPUR[spur],
      weg: WEG[name.startsWith('stern') ? 'instrumente' : name],
      licht: LICHT[name],
      staerke,
    };
    return m;
  });
}
// alle Ebenen auf die Zeit t setzen
export function cockMove(L, t) {
  for (const m of L) {
    const { spur, weg, licht, staerke } = m.userData,
      [a, b, c, d, e, f, g, i] = homographie(spur.box, spurBei(spur.k, t)),
      [x, y] = weg ? reihe(weg, WEGBILD, t) : [0, 0];
    m.material.uniforms.H.value.set(a, b, a * x + b * y + c, d, e, d * x + e * y + f, g, i, g * x + i * y + 1);
    m.material.uniforms.hell.value.set(...(licht ? reihe(licht, LICHTBILD, t) : [1, 1, 1]));
    // Glitzern: Staerke je Bild, zwischendurch erlischt der Stern
    if (staerke) m.material.uniforms.deck.value = 0.111 * staerke[Math.min(staerke.length - 1, Math.max(0, Math.round(t * 30) - 148))];
  }
}
