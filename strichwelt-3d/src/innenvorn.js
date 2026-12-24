// Dales Auto (Szene A): Vordersitz ganz vorn mit dem Handy darauf und der Geldschein am Spiegel.
import { rng, lerp, ss } from './engine.js';
import { fleck, linie, flaeche, naht, schritte } from './mal.js';
import { T } from './innenmasse.js';
import { P, teil, drin, korn } from './innenoben.js';

// Lederglanz: feine Faeltchen, jedes ein heller Strich mit dunkler Unterkante; zur Mitte (cx, cy) hin dichter
const knitter = (c, p, n, { cx, cy, rx, ry, dreh = 0, a = 0.8, sd = 1, l = 2.2, steil = 0.5 }) =>
  drin(
    c,
    p,
    () => {
      const R = rng(sd),
        co = Math.cos(dreh),
        si = Math.sin(dreh);
      c.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const w = R() * 6.283,
          r = Math.pow(R(), 0.7),
          u = Math.cos(w) * r * rx,
          v = Math.sin(w) * r * ry,
          x = cx + u * co - v * si,
          y = cy + u * si + v * co,
          k = l * (0.4 + R()),
          h = (R() - 0.5) * steil * k,
          staerke = a * (1 - r * 0.75) * (0.4 + 0.6 * R());
        for (const [d, col, w2, m] of [
          [0.8, '#3a3136', 0.9, 0.8],
          [0, '#f4eef2', 0.8, 1],
        ]) {
          c.globalAlpha = staerke * m;
          c.strokeStyle = col;
          c.lineWidth = w2;
          c.beginPath();
          c.moveTo(x - k / 2, y + d + h);
          c.quadraticCurveTo(x, y + d - 0.5 * k * R(), x + k / 2, y + d - h);
          c.stroke();
        }
      }
      c.globalAlpha = 1;
    },
    0.15,
  );
export const vordersitz = (c) => {
  flaeche(c, T.vornF, { rund: 0.2, n: 60 });
  flaeche(c, T.vornL, { rund: 0.2, n: 90 });
  teil(c, 'vornLeder', { rund: 0.15, n: 80, plus: 1 });
  const feld = P(
    '-260,896 0,911 33,913 150,928 190,931 210,936 225,948 240,968 252,990 262,1018 270,1050 275,1088 268,1112 250,1160 238,1200 225,1240 212,1280 190,1340 170,1420 -260,1420',
  );
  // Band zwischen den Naehten: glaenzend, rechts in den Schatten laufend
  flaeche(c, T.vornS, { rund: 0.15, weich: 0.5 });
  teil(c, 'vornBand', { rund: 0.15, n: 50, plus: 1 });
  linie(c, P('0,891 60,894 150,904 205,909.6 222,916 237,927 251,944 264,967 273,995 279,1026'), '#3a3238', 3, { a: 0.6, bl: 1.2, rund: 0.15 });
  linie(c, P('60,912 150,924 190,927 211,932 227,944 243,964 255,988 265,1016'), '#5b5257', 3, { a: 0.5, bl: 1.6, rund: 0.15 });
  linie(c, P('150,914 190,917 212,922 226,932 236,945'), '#e9e4e8', 8, { a: 0.4, bl: 4, rund: 0.2 });
  fleck(c, P('206,914 220,918 230,928 236,942 228,940 216,928'), '#ffffff', 0.55, 3);
  const band = T.vornS.p;
  knitter(c, band, 700, { cx: 170, cy: 915, rx: 90, ry: 16, dreh: 0.08, a: 0.5, sd: 7, l: 1.5, steil: 4 });
  knitter(c, band, 420, { cx: 214, cy: 924, rx: 24, ry: 16, dreh: 0.5, a: 0.7, sd: 8, l: 1.6, steil: 3 });
  knitter(c, band, 700, { cx: 20, cy: 900, rx: 120, ry: 14, dreh: 0.1, a: 0.35, sd: 9, l: 1.5, steil: 4 });
  // rotes Feld
  c.save();
  flaeche(c, { p: feld, f: T.vornF.f }, { rund: 0.15, n: 60 });
  teil(c, 'vornRot', { rund: 0.12, n: 60, plus: 3 });
  c.restore();
  drin(
    c,
    feld,
    () => {
      fleck(c, P('232,960 262,1030 280,1090 260,1170 220,1290 180,1290 205,1190 222,1090'), '#3c0008', 0.35, 14);
      fleck(c, P('238,966 252,992 262,1024 262,1046 252,1024 240,992'), '#c8481a', 0.55, 5);
      // Falten: weiche schraege Striche, zur Tiefe hin laenger
      const bahn = P('198,1008 184,1030 160,1062 136,1098 112,1138 90,1180 68,1222 48,1262 28,1304 8,1346');
      schritte(bahn, 11.6).forEach(([x, y], i) => {
        const l = 7 + Math.min(14, i * 1.5);
        linie(
          c,
          [
            [x - l * 0.45, y - l],
            [x, y],
            [x + l * 0.5, y + l],
          ],
          '#24000f',
          3.4,
          { a: 0.62, bl: 1.8 },
        );
        linie(
          c,
          [
            [x - l * 0.45 + 5, y - l],
            [x + 5, y],
            [x + l * 0.5 + 5, y + l],
          ],
          '#b20048',
          1.8,
          { a: 0.16, bl: 1.4 },
        );
      });
      const R = rng(9);
      for (let i = 0; i < 30; i++) {
        const x = R() * 150,
          y = 1030 + R() * 200;
        fleck(
          c,
          [
            [x, y],
            [x + 4, y + 1],
            [x + 3, y + 5],
            [x - 1, y + 4],
          ],
          '#4c0020',
          0.22,
          1.6,
        );
      }
      korn(c, P('0,930 200,940 270,1080 210,1280 0,1280'), 900, { hell: '#c00c50', dunkel: '#4a0018', a: 0.12, w: 1, l: 1.6, sd: 33 });
      linie(c, feld.slice(0, 12), '#3a0012', 5, { a: 0.6, bl: 1.6 });
    },
    0.15,
  );
  linie(
    c,
    feld.slice(1, 9).map(([x, y]) => [x, y - 1.4]),
    '#efe6e8',
    0.8,
    { a: 0.4 },
  );
  // Glanz auf der Schulter: dichte Faeltchen, sonst fast glattes Leder
  const leder = T.vornL.p;
  fleck(c, P('196,862 236,860 242,880 238,902 204,902 180,884'), '#c9c0c6', 0.35, 9);
  knitter(c, leder, 380, { cx: 222, cy: 880, rx: 30, ry: 22, dreh: 0.3, a: 0.6, sd: 3, l: 1.7, steil: 1.2 });
  knitter(c, leder, 300, { cx: 170, cy: 872, rx: 70, ry: 15, dreh: 0.12, a: 0.22, sd: 4, l: 1.7, steil: 1 });
  knitter(c, leder, 200, { cx: 40, cy: 860, rx: 90, ry: 16, dreh: 0.05, a: 0.13, sd: 14, l: 1.7, steil: 1 });
  korn(c, P('0,823 125,830 246,839 300,900 313,965 300,1030 270,960 220,908 0,888'), 700, {
    hell: '#c8bcc2',
    dunkel: '#4a4046',
    a: 0.09,
    w: 0.8,
    l: 1.2,
    sd: 6,
  });
  linie(c, P('0,824 125,831 200,836 246,840 262,847 280,863 292,881'), '#a99fa6', 1, { a: 0.35, rund: 0.2 });
  linie(c, P('292,881 302,905 309,935 313,965 314,985 308,1010 298,1040'), '#a59da2', 1, { a: 0.42, rund: 0.2, strich: [30, 2, 14, 1] });
  // Sonne auf der Schulterkante: heller Kern, golden auslaufend
  fleck(c, P('255,843 268,847 282,862 292,880 298,896 288,894 276,878 266,860'), '#8a6230', 0.75, 4);
  fleck(c, P('273,860 283,870 291,884 289,892 282,883 275,871'), '#c98a24', 0.8, 3);
  fleck(c, P('277,866 284,874 288,884 283,880'), '#e8a82e', 0.7, 1.6);
  fleck(c, P('258,845 266,847 272,852 274,858 267,856 261,850'), '#cdbda4', 0.85, 2.6);
  fleck(c, P('261,847 267,849 271,854 266,853'), '#efe2cc', 0.8, 1.4);
  knitter(c, P('255,843 268,847 282,862 298,896 288,894 266,860'), 90, {
    cx: 276,
    cy: 868,
    rx: 12,
    ry: 30,
    dreh: -0.6,
    a: 0.35,
    sd: 12,
    l: 1.8,
    steil: 1,
  });
  // Naehte: oben Rot und Schwarz im Wechsel, unten rosa Stiche im Rot
  const n1 = P('-260,872 0,889 30,890 150,902 180,904 205,907 222,913 238,925 252,942 265,965 275,995 281,1025 286,1064');
  linie(c, n1, '#16060c', 2.6, { a: 0.9, rund: 0.15 });
  linie(
    c,
    n1.map(([x, y]) => [x, y - 1.7]),
    '#d8ced4',
    0.6,
    { a: 0.35, rund: 0.15 },
  );
  naht(c, n1, { d: 6, l: 2.5, w: 1.5, col: '#c8385a', rinne: null });
  naht(
    c,
    feld.slice(0, 12).map(([x, y], i) => (i < 5 ? [x, y + 2.4] : [x - 2.6, y + 1.8])),
    { d: 6.6, l: 3.8, w: 1.4, col: '#f4587c', rinne: null },
  );
  for (const p of ['34,973 14,990 -20,1010 -120,1070', '26,1000 6,1016 -20,1036 -120,1096'])
    naht(c, P(p), { d: 7, l: 4, w: 1.3, col: '#d8507a', rinne: null });
};
// ---------- Handy: Karte 100 x 172 ----------
// Lage des Bildinhalts im Glas: [Bild, Streckung, Versatz, Neigung]; das Original laesst ihn beim Bremsen nach unten rutschen
const INHALT = [
  [0, 1, 1, -0.02],
  [6, 1, 1, -0.02],
  [11, 0.98, 3.5, -0.06],
  [15, 0.96, 4, -0.055],
  [18, 0.95, 4.5, -0.03],
  [20, 1, 6, -0.05],
  [22, 1.02, 7.8, -0.045],
  [24, 1.17, 14.5, -0.04],
  [25, 1.6, 11, -0.04],
  [26, 1.6, 17, -0.04],
];
export const handy = (c, t) => {
  const klar = ss(0.2, 0.62, t), // erst ueberstrahlt, dann wird die Meldung lesbar unscharf
    platte = (x, y, w, h, r) => {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    };
  c.fillStyle = '#0a0c26';
  platte(0, 0, 100, 172, 2);
  c.save();
  c.beginPath();
  c.roundRect(1.6, 1.4, 96, 168.6, 2);
  c.clip();
  const f = Math.min(26, t * 30),
    k = Math.min(
      INHALT.length - 2,
      INHALT.findLastIndex((z) => z[0] <= f),
    ),
    [, dehn, tief, neig] = INHALT[k].map((v, n) => lerp(v, INHALT[k + 1][n], (f - INHALT[k][0]) / (INHALT[k + 1][0] - INHALT[k][0])));
  c.fillStyle = '#2f5cf2';
  c.fillRect(0, 0, 100, 172);
  c.transform(1, neig, 0, dehn, 0, tief);
  const g = c.createLinearGradient(8, -6, 58, 172);
  for (const [q, col] of [
    [0, '#2f5cf2'],
    [0.14, '#4f56f0'],
    [0.32, '#8a50ec'],
    [0.5, '#c24ae2'],
    [0.64, '#e45cc8'],
    [0.78, '#f27cb2'],
    [0.92, '#f796a0'],
    [1, '#f8a492'],
  ])
    g.addColorStop(q, col);
  c.fillStyle = g;
  c.fillRect(-10, -30, 120, 230);
  fleck(c, P('74,120 100,80 100,172 56,172'), '#fbb48e', 0.55, 16);
  fleck(c, P('80,0 100,0 100,60 88,60'), '#8a62f4', 0.45, 10);
  // Kreise im Hintergrundbild
  for (const [x, y, r, col, a] of [
    [25, 127, 24, '#f4bfe0', 0.72],
    [75, 101, 17.6, '#eea6ea', 0.72],
    [56, 148, 13, '#fbd2c2', 0.82],
    [2, 62, 13, '#7a50f0', 0.35],
  ]) {
    c.globalAlpha = a;
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
  // Schrift strahlt: weicher Hof, darueber die Ziffern mit blassgrauem Kern
  const text = (s, x, y, h, w, dick, col, hof, kontur = 1) => {
    c.save();
    c.font = `${dick} 40px "Libre Franklin"`;
    c.textAlign = 'left';
    c.translate(x, y);
    c.scale(w / c.measureText(s).width, h / 29);
    if (hof) {
      c.shadowColor = '#ffffff';
      c.shadowBlur = hof;
      c.strokeStyle = '#ffffff';
      c.lineWidth = kontur;
      c.lineJoin = 'round';
      c.strokeText(s, 0, 0);
    }
    c.fillStyle = col;
    c.fillText(s, 0, 0);
    c.restore();
  };
  fleck(c, P('14,30 82,28 84,52 16,54'), '#d8c4ff', 0.3, 9);
  const R = rng(17);
  text('Friday, November 7', 20, 20, 4.8, 53, 800, '#ffffff', lerp(6, 3, klar), lerp(2.6, 1, klar));
  text('10:24', 13.5, 50.4, 21, 69, 900, klar > 0.5 ? '#f1edf3' : '#fcfafd', lerp(13, 8, klar), 1.4);
  // Meldung
  c.save();
  c.shadowColor = '#ffffff';
  c.shadowBlur = lerp(9, 4, klar) * 3;
  c.fillStyle = klar > 0.5 ? '#f1eef0' : '#fbf8fa';
  platte(5, 66.4, 87, 21.6, 5);
  c.restore();
  fleck(c, P('9,70 24,70 24,85 9,85'), klar > 0.5 ? '#a4e2ba' : '#a8f4c0', 0.9, 1.8, 0.2);
  linie(c, P('10.6,72 10.6,83'), '#74d09c', 2, { a: 0.55, bl: 1 });
  linie(
    c,
    [
      [17, 74],
      [20, 74.6],
      [20, 81],
      [17, 81.4],
    ],
    '#e4fbe8',
    1.8,
    { zu: true, bl: 0.8 },
  );
  c.globalAlpha = 1;
  // Meldungszeile: schmale Versalien, vom Codec bis zur Unlesbarkeit verwischt
  for (let i = 0; i < 19; i++) {
    if (i === 10) continue;
    const x = 29 + i * 3.1,
      a = (0.2 + 0.55 * klar) * (0.7 + 0.3 * R()),
      o = { a, bl: 0.3 * (1.8 - klar) },
      w = 1.1 + R() * 0.8;
    linie(
      c,
      [
        [x, 74],
        [x - 0.2, 78.4],
      ],
      '#77727e',
      0.75,
      o,
    );
    if (R() < 0.75)
      linie(
        c,
        [
          [x + w, 74.2],
          [x + w - 0.2, 78.4],
        ],
        '#8a8590',
        0.6,
        o,
      );
    const q = 74.2 + R() * 4;
    linie(
      c,
      [
        [x, q],
        [x + w, q + (R() - 0.5) * 1.6],
      ],
      '#8a8590',
      0.6,
      o,
    );
  }
  c.save();
  c.shadowColor = '#ffffff';
  c.shadowBlur = 8;
  c.fillStyle = '#fff2ea';
  platte(30, 165, 37, 1.6, 0.8);
  c.restore();
  // Ueberstrahlung am Anfang
  if (klar < 1) fleck(c, P('4,10 96,10 96,96 4,96'), '#eecbff', 0.22 * (1 - klar), 14);
  c.restore();
  linie(c, P('1.6,4 1.6,168'), '#c86a9a', 0.7, { a: 0.35 });
};
export const handyrand = (c) => {
  // Gehaeuse: blaue Kante, unten dunkler
  const g = c.createLinearGradient(0, 0, 40, 172);
  for (const [q, col] of [
    [0, '#3a63d8'],
    [0.3, '#34559e'],
    [0.62, '#3c5a9a'],
    [0.86, '#2f3f8a'],
    [1, '#2e2a62'],
  ])
    g.addColorStop(q, col);
  c.fillStyle = g;
  c.beginPath();
  c.roundRect(0, 0, 100, 172, 8);
  c.fill();
  linie(c, P('97.4,14 97.6,90 97.4,158'), '#7f8ad8', 1, { a: 0.6 });
  linie(c, P('98.6,96 98.4,160 94,168'), '#43305e', 2.4, { a: 0.8, bl: 0.5 });
  linie(c, P('2,150 40,168 96,170'), '#231f52', 5, { a: 0.6, bl: 2 });
};
export const handyschatten = (c) => fleck(c, P('14,16 104,14 108,174 14,176'), '#160c1a', 0.6, 6, 0.15);
// ---------- Geldschein am Spiegel ----------
export const faden = (c) => {
  c.fillStyle = '#8f9dbc';
  c.globalAlpha = 0.6;
  c.fillRect(0, 2, 60, 2);
};
export const schein = (c) => {
  // 100 x 52, tuerkis mit dunklem, unruhigem Rand
  c.fillStyle = '#061d1a';
  c.beginPath();
  c.roundRect(0, 0, 100, 52, 2);
  c.fill();
  const g = c.createLinearGradient(0, 0, 100, 40);
  g.addColorStop(0, '#439186');
  g.addColorStop(0.5, '#4a9d92');
  g.addColorStop(1, '#418c82');
  fleck(c, P('3.4,4 40,3.2 70,3.8 96.4,3.6 96.8,26 96.2,48 60,48.6 20,48 3.4,48.2 3,24'), g, 1, 0.5, 0.05);
  const R = rng(23);
  for (let i = 0; i < 70; i++) {
    const x = 5 + R() * 90,
      y = 5 + R() * 42;
    fleck(
      c,
      [
        [x, y],
        [x + 3 + R() * 5, y + 0.6],
        [x + 2, y + 2 + R() * 2],
      ],
      R() < 0.5 ? '#5aa89e' : '#2b6a64',
      0.12,
      1.4,
    );
  }
  linie(c, P('6,7 94,6.4 94.4,45.6 6,45.4'), '#2c6e67', 1, { zu: true, a: 0.8, bl: 0.3, strich: [9, 2, 4, 1.5] });
  c.save();
  c.filter = 'blur(0.7px)';
  c.strokeStyle = '#113c37';
  c.lineWidth = 2.6;
  c.beginPath();
  c.ellipse(50, 25, 13.6, 17, 0, 0, 7);
  c.stroke();
  c.globalAlpha = 0.5;
  c.strokeStyle = '#7cc4ba';
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(50, 25, 15.8, 19, 0, 0, 7);
  c.stroke();
  c.globalAlpha = 1;
  c.fillStyle = '#0b2a26';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '900 23px "Libre Franklin"';
  c.fillText('$', 17, 26);
  c.fillText('$', 83, 26);
  c.restore();
  // Schriftzug unten: nur noch ein verwischter dunkler Streif
  for (let i = 0; i < 26; i++) {
    const x = 27 + R() * 42;
    linie(
      c,
      [
        [x, 42.6 + R() * 4],
        [x + 2 + R() * 4, 42.6 + R() * 4],
      ],
      R() < 0.75 ? '#1d5a53' : '#0f3a35',
      1.6,
      { a: 0.75, bl: 0.6 },
    );
  }
  linie(c, P('4,3.6 96,3.4'), '#7cc4ba', 0.8, { a: 0.5 });
};
