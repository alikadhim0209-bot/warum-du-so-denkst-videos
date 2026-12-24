// Gemalter Innenraum als gestaffelte Ebenen (2.5D). Koordinaten = Pixel im 720x1280-Bild
import { canvasTex, rng, lerp, clamp, ss } from './engine.js';
import { Raum, flaeche, fleck, linie, kurve } from './mal.js';
import { T, EB, BAHN, NACH } from './innenmasse.js';
import { scheibenblick } from './scheibenblick.js';
import { dach, lampen, halter, blende, spiegel } from './innenoben.js';
import { aussen, wolkenbank, saeuleA, rahmen, vorbei, himmelende, saeulenfuss, rahmendunst } from './innendraussen.js';
import { schwenk, schwenktuer, endfenster, endsaeule, endheck } from './innenschwenk.js';
import { hinten, saeuleC, clips, kopfstuetze, lehne, lehnenschatten, wange, wangenlicht, fond } from './innenlehne.js';
import { instrumente, zeigerlage, dash, dashhinten, stegrot } from './innenpult.js';
import { tafel, konsole, knopf1, knopf2 } from './innenkonsole.js';
import { dachende } from './innendachende.js';
import { rad, saeule, saeulenschatten, kasten, ring } from './innenlenkrad.js';
import { vordersitz, handy, handyrand, handyschatten, schein, faden } from './innenvorn.js';
import { sitz, schale, hebel } from './innensitz.js';
import { tuer, tuersaum, tuerschwelle, tuerlicht, tuerbogen, tuerfuss, fusswand, tuerluft } from './innentuer.js';
const M = 110,
  S = 1.6;
export const LAYER = { M, S, w: 720 + 2 * M, h: 1280 + 2 * M };
export const layer = (fn) =>
  canvasTex(LAYER.w * S, LAYER.h * S, (c) => {
    c.scale(S, S);
    c.translate(M, M);
    fn(c);
  });
export function path(c, p, r = 0) {
  c.beginPath();
  if (!r) p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q)));
  else {
    const n = p.length;
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    c.moveTo(...m(p[n - 1], p[0]));
    for (let i = 0; i < n; i++) {
      const e = m(p[i], p[(i + 1) % n]);
      c.arcTo(p[i][0], p[i][1], e[0], e[1], r);
      c.lineTo(...e);
    }
  }
  c.closePath();
}
export function grad(c, a, b, cols) {
  const g = c.createLinearGradient(...a, ...b);
  cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k));
  return g;
}
export function shape(c, p, fill, { r = 0, edge = 'rgba(8,6,16,.85)', w = 2.5, hi, lo = 'rgba(0,0,20,.35)', sh = 0 } = {}) {
  c.save();
  if (sh) {
    c.shadowColor = 'rgba(0,0,15,.7)';
    c.shadowBlur = sh;
    c.shadowOffsetY = sh * 0.4;
  }
  path(c, p, r);
  c.fillStyle = fill;
  c.fill();
  c.restore();
  c.save();
  path(c, p, r);
  c.clip();
  if (lo) {
    c.save();
    c.translate(-7, -9);
    path(c, p, r);
    c.strokeStyle = lo;
    c.lineWidth = 26;
    c.filter = 'blur(9px)';
    c.stroke();
    c.restore();
  }
  if (hi) {
    c.save();
    c.translate(3, 4);
    path(c, p, r);
    c.strokeStyle = hi;
    c.lineWidth = 4;
    c.filter = 'blur(1.6px)';
    c.stroke();
    c.restore();
  }
  c.restore();
  if (w) {
    path(c, p, r);
    c.strokeStyle = edge;
    c.lineWidth = w;
    c.lineJoin = 'round';
    c.stroke();
  }
}
export function grain(c, p, r, n, a = 0.06, sd = 1) {
  c.save();
  path(c, p, r);
  c.clip();
  const R = rng(sd);
  const xs = p.map((q) => q[0]),
    ys = p.map((q) => q[1]);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  for (let i = 0; i < n; i++) {
    c.fillStyle = R() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,10,${a * 1.4})`;
    c.fillRect(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 1 + R() * 2.4, 1 + R() * 1.4);
  }
  c.restore();
}
export function beam(c, p, a, col = '255,190,120') {
  c.save();
  path(c, p);
  c.fillStyle = `rgba(${col},${a})`;
  c.filter = 'blur(5px)';
  c.fill();
  c.restore();
}
export function dashline(c, pts, col, w, d) {
  c.save();
  c.strokeStyle = col;
  c.lineWidth = w;
  c.setLineDash(d);
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) {
    const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    c.quadraticCurveTo(...pts[i], ...(i === pts.length - 2 ? pts[i + 1] : m));
  }
  c.stroke();
  c.restore();
}

// ---------- Dales Auto von innen (Szene A) ----------
// Jede Lage wird in den Bildkoordinaten ihres Referenzbildes gemalt und liegt als Flaeche im Raum.

const baeume = (c) => {
  // Baumreihe: Kronen aus vielen kleinen Blattflecken, unten im Dunst, dazwischen schmale Zypressen
  const R = rng(21);
  const krone = (x, y, r, h, col, a, n = 70) => {
    c.save();
    c.filter = 'blur(3px)';
    c.globalAlpha = a * 0.75;
    c.fillStyle = col[1];
    c.beginPath();
    c.ellipse(x, y - h * 0.5, r * 0.82, h * 0.46, 0, 0, 7);
    c.fill();
    c.restore();
    for (let i = 0; i < n; i++) {
      const u = R() * 6.28,
        v = Math.sqrt(R()),
        px = x + Math.cos(u) * v * r,
        py = y - h * 0.52 + Math.sin(u) * v * h * 0.5,
        hell = clamp((y - py) / h + (px - x) / r / 4);
      const q = 1.2 + R() * r * 0.13;
      fleck(
        c,
        [
          [px - q, py + q * 0.3],
          [px - q * 0.2, py - q * 0.8],
          [px + q, py - q * 0.1],
          [px + q * 0.3, py + q * 0.8],
        ],
        col[Math.min(col.length - 1, Math.floor((1 - hell) * col.length + R() * 0.9))],
        a * (0.3 + 0.4 * R()),
        0.9,
      );
    }
  };
  const gr = ['#a3d8a8', '#8fcb9e', '#7dbc98', '#69a892'],
    fern = ['#b4dfda', '#95cbc4', '#7fb8b2', '#73aaa6'];
  for (let x = 205; x < 885; x += 15) krone(x, 489, 13 + R() * 6, 20 + R() * 17, fern, 0.55, 18);
  for (const [x, r, h] of [
    [250, 20, 32],
    [338, 17, 36],
    [380, 17, 54],
    [429, 19, 54],
    [447, 13, 47],
    [475, 15, 34],
    [585, 40, 62],
    [612, 28, 50],
    [648, 24, 40],
    [702, 38, 58],
    [735, 24, 44],
    [778, 30, 46],
  ])
    krone(x, 487, r, h, gr, 0.72);
  // Zypressen
  for (const [x, h, w] of [
    [356, 47, 3.6],
    [366, 34, 3],
    [403, 55, 4],
    [409, 44, 3.4],
    [446, 46, 3],
    [730, 48, 4.4],
  ]) {
    fleck(
      c,
      [
        [x - w, 487],
        [x - w * 1.05, 487 - h * 0.35],
        [x - w * 0.5, 487 - h * 0.75],
        [x, 487 - h],
        [x + w * 0.6, 487 - h * 0.7],
        [x + w, 487 - h * 0.3],
        [x + w, 487],
      ],
      '#5b9797',
      0.78,
      0.9,
    );
    for (let i = 0; i < 12; i++)
      fleck(
        c,
        [[x - w + R() * w, 486 - R() * h * 0.7]].flatMap(([p, q]) => [
          [p, q],
          [p + 2, q - 2.6],
          [p + 2.6, q],
        ]),
        i % 2 ? '#447f86' : '#7ab0a8',
        0.5,
        0.4,
      );
  }
  // dunkles Gebuesch am Fuss der Haeuser
  for (let x = 205; x < 885; x += 4.4)
    fleck(
      c,
      [
        [x, 487],
        [x + 1, 480 - R() * 6],
        [x + 4, 479 - R() * 5],
        [x + 7, 487],
      ],
      ['#6fa79c', '#86bba8', '#5f978f', '#9dccb4'][(R() * 4) | 0],
      0.5,
      0.8,
    );
};
const haeuser = (c) => {
  // Siedlung am Horizont: helle Kaesten unterschiedlicher Hoehe, davor Wiese mit Sonnenstreifen
  flaeche(c, T.wiese, { weich: 1.5 });
  const R = rng(5);
  for (let x = 206; x < 880;) {
    const w = 8 + R() * 17,
      h = 4 + R() * R() * 9;
    c.globalAlpha = 0.94;
    c.fillStyle = R() < 0.3 ? '#d6dfe0' : '#f0f1ec';
    c.fillRect(x, 492 - h, w, h);
    c.globalAlpha = 0.7;
    c.fillStyle = '#7f979a';
    c.fillRect(x, 492 - h, w, 0.8);
    c.fillStyle = '#6d8890';
    for (let i = 2; i < w - 2; i += 3.4 + R() * 3) c.fillRect(x + i, 494 - h + R(), 1.2, 1.7);
    c.fillStyle = '#9fb4b0';
    c.fillRect(x + w * 0.7, 492 - h, w * 0.3, h);
    c.globalAlpha = 1;
    x += w + (R() < 0.35 ? 3 + R() * 9 : 0.4);
  }
  linie(
    c,
    [
      [200, 492.6],
      [880, 497],
    ],
    '#8eaa8a',
    1.4,
    { a: 0.7 },
  );
  for (let i = 0; i < 60; i++) {
    const x = 200 + R() * 680,
      y = 495 + R() * 22;
    fleck(
      c,
      [
        [x, y],
        [x + 20 + R() * 40, y + 1],
        [x + 14 + R() * 30, y + 3],
        [x + 4, y + 2.4],
      ],
      ['#e6e6a6', '#cfdc9a', '#a9c98a', '#e9ecc4'][(R() * 4) | 0],
      0.45,
      1.6,
    );
  }
};
// Strommast, zieht draussen vorbei
const mast = (c) => {
  linie(
    c,
    [
      [-1, 346],
      [0, 420],
      [1, 490],
    ],
    '#75626a',
    2.9,
    { a: 0.95, kappe: 'butt' },
  );
  linie(
    c,
    [
      [-1.9, 346],
      [-0.9, 420],
      [0, 490],
    ],
    '#b39a9c',
    0.9,
    { a: 0.85, kappe: 'butt' },
  );
  linie(
    c,
    [
      [-4, 350],
      [3.4, 352.6],
    ],
    '#4a4048',
    1.5,
  );
};

// Boden: Teppich mit Trittmatte; Schlagschatten wandern, weil der Wagen dreht (eigene Lage)
const boden = (c) => {
  fleck(
    c,
    [
      [-300, 640],
      [900, 640],
      [900, 780],
      [-300, 780],
    ],
    '#3a2c2e',
    1,
    0,
    0,
  );
  flaeche(
    c,
    {
      p: [
        [-500, 720],
        [1300, 720],
        [1300, 1900],
        [-500, 1900],
      ],
      f: [
        [150, 860, '#2c2a30'],
        [250, 860, '#3f3638'],
        [330, 900, '#4a3a34'],
        [340, 940, '#483934'],
        [420, 900, '#57423a'],
        [430, 960, '#574137'],
        [480, 1000, '#54403a'],
        [410, 1000, '#4f3e36'],
        [480, 1040, '#513b34'],
        [400, 1100, '#403230'],
        [380, 1200, '#33262f'],
        [500, 1200, '#35282f'],
        [600, 1200, '#33272c'],
        [600, 1260, '#30232a'],
        [430, 870, '#52402f'],
        [440, 850, '#4f3e34'],
        [530, 820, '#48382f'],
        [520, 800, '#443630'],
        [560, 900, '#5c4233'],
        [580, 950, '#5c402e'],
        [540, 960, '#61422d'],
        [500, 960, '#614132'],
        [560, 990, '#5c4030'],
        [620, 1040, '#47322b'],
        [680, 1060, '#3b2d2c'],
        [700, 1000, '#3f302e'],
        [650, 1230, '#2f2229'],
        [560, 850, '#54402f'],
        [480, 780, '#4a3a38'],
        [350, 1290, '#251c26'],
        [700, 1290, '#30242c'],
        [200, 1000, '#403234'],
        [200, 1250, '#1c1520'],
      ],
    },
    { rund: 0, n: 110 },
  );
  // Schweller hinten
  fleck(
    c,
    [
      [180, 1174],
      [240, 1188],
      [300, 1203],
      [352, 1219],
      [450, 1238],
      [600, 1266],
      [760, 1300],
      [760, 1500],
      [180, 1500],
    ],
    '#1b1521',
    0.75,
    7,
    0.1,
  );
  fleck(
    c,
    [
      [180, 1176],
      [240, 1190],
      [300, 1205],
      [352, 1221],
      [352, 1500],
      [180, 1500],
    ],
    '#04030e',
    1,
    1,
    0,
  );
  linie(
    c,
    [
      [200, 1177],
      [241, 1187.5],
      [300, 1202],
      [352, 1218],
      [380, 1225],
    ],
    '#7a7f92',
    1.4,
    { a: 0.7 },
  );
  linie(
    c,
    [
      [340, 1262],
      [420, 1268],
      [520, 1284],
      [660, 1310],
    ],
    '#4a4052',
    9,
    { a: 0.35, bl: 5 },
  );
};
// Schlagschatten auf dem Teppich zwischen den gemessenen Zeiten 0, 14/30 und 32/30 s
const zw = (t, z, P) => {
  let j = 0;
  while (j < z.length - 2 && z[j + 1] <= t) j++;
  const u = clamp((t - z[j]) / (z[j + 1] - z[j]));
  return P[j].map((p, i) => [lerp(p[0], P[j + 1][i][0], u), lerp(p[1], P[j + 1][i][1], u)]);
};
const Z3 = [0, 14 / 30, 32 / 30];
const SCH = {
  // Schatten des Vordersitzes
  sitz: [
    [
      [200, 960],
      [310, 962],
      [340, 966],
      [362, 972],
      [376, 984],
      [385, 1003],
      [386, 1030],
      [380, 1070],
      [370, 1110],
      [360, 1160],
      [354, 1222],
      [200, 1190],
    ],
    [
      [200, 960],
      [310, 968],
      [345, 972],
      [368, 980],
      [382, 994],
      [389, 1012],
      [390, 1040],
      [385, 1080],
      [378, 1120],
      [370, 1165],
      [360, 1224],
      [200, 1190],
    ],
    [
      [200, 960],
      [320, 968],
      [360, 974],
      [388, 984],
      [403, 1000],
      [410, 1025],
      [410, 1050],
      [407, 1090],
      [402, 1130],
      [396, 1170],
      [388, 1230],
      [200, 1190],
    ],
  ],
  // langer Streifen der A-Saeule quer ueber den Boden
  band: [
    [
      [400, 884],
      [418, 889],
      [440, 898],
      [456, 906],
      [470, 940],
      [500, 952],
      [560, 975],
      [600, 1000],
      [650, 1040],
      [700, 1080],
      [900, 1230],
      [900, 1360],
      [720, 1180],
      [640, 1110],
      [560, 1050],
      [500, 1000],
      [458, 960],
      [430, 920],
    ],
    [
      [376, 876],
      [400, 880],
      [440, 898],
      [470, 920],
      [500, 936],
      [540, 950],
      [580, 972],
      [610, 1000],
      [650, 1045],
      [700, 1090],
      [900, 1260],
      [900, 1390],
      [720, 1200],
      [650, 1125],
      [590, 1070],
      [530, 1010],
      [470, 960],
      [420, 910],
    ],
    [
      [376, 872],
      [420, 868],
      [440, 880],
      [470, 900],
      [510, 914],
      [545, 918],
      [575, 945],
      [610, 990],
      [660, 1030],
      [700, 1062],
      [900, 1230],
      [900, 1390],
      [720, 1130],
      [650, 1062],
      [590, 1010],
      [550, 972],
      [490, 946],
      [440, 902],
    ],
  ],
  // unter dem Sitz
  unten: [
    [
      [60, 780],
      [470, 770],
      [486, 790],
      [482, 812],
      [452, 818],
      [444, 846],
      [430, 868],
      [400, 880],
      [360, 872],
      [300, 878],
      [180, 876],
      [60, 882],
    ],
    [
      [60, 780],
      [470, 770],
      [490, 800],
      [480, 830],
      [462, 850],
      [440, 862],
      [410, 880],
      [370, 876],
      [300, 866],
      [240, 862],
      [180, 860],
      [60, 866],
    ],
    [
      [60, 780],
      [470, 770],
      [490, 800],
      [496, 840],
      [500, 862],
      [480, 880],
      [440, 888],
      [420, 879],
      [360, 880],
      [290, 868],
      [180, 860],
      [60, 866],
    ],
  ],
  pedal: [
    [
      [470, 872],
      [480, 862],
      [500, 850],
      [520, 858],
      [584, 858],
      [584, 869],
      [540, 872],
      [548, 900],
      [540, 920],
      [500, 936],
      [476, 944],
      [470, 930],
    ],
    [
      [466, 900],
      [500, 880],
      [520, 868],
      [540, 872],
      [556, 880],
      [560, 896],
      [556, 914],
      [540, 930],
      [510, 946],
      [480, 954],
      [470, 950],
      [462, 930],
    ],
    [
      [466, 940],
      [500, 910],
      [530, 896],
      [548, 890],
      [556, 896],
      [566, 906],
      [570, 920],
      [570, 930],
      [540, 950],
      [500, 956],
      [480, 954],
      [470, 950],
    ],
  ],
};
const bodenschatten = (c, t) => {
  const s = (k) => zw(t, Z3, SCH[k]);
  // unter dem Sitz fast schwarz
  const U = s('unten');
  const v = c.createLinearGradient(180, 0, 480, 0);
  v.addColorStop(0, 'rgba(6,5,12,.97)');
  v.addColorStop(0.3, 'rgba(10,8,14,.9)');
  v.addColorStop(0.55, 'rgba(32,20,16,.86)');
  v.addColorStop(1, 'rgba(56,34,20,.7)');
  fleck(c, U, v, 1, 0.8, 0.15);
  const b = c.createLinearGradient(420, 900, 720, 1160);
  b.addColorStop(0, 'rgba(58,36,20,.8)');
  b.addColorStop(0.35, 'rgba(66,34,14,.82)');
  b.addColorStop(0.65, 'rgba(48,24,16,.86)');
  b.addColorStop(1, 'rgba(22,12,14,.9)');
  fleck(c, s('band'), b, 1, 0.7, 0.12);
  fleck(c, s('pedal'), '#48260f', 0.72, 1, 0.3);
  // Schatten des angehobenen Fusses, solange nicht gebremst wird
  const h = 1 - ss(0.2, 0.3, t);
  if (h > 0) {
    fleck(
      c,
      [
        [418, 858],
        [428, 855],
        [433, 864],
        [444, 866],
        [447, 876],
        [440, 884],
        [431, 882],
        [429, 872],
        [421, 868],
      ],
      '#38200f',
      0.75 * h,
      1.2,
      0.3,
    );
  }
  const d = c.createLinearGradient(0, 960, 0, 1200);
  d.addColorStop(0, 'rgba(46,32,30,.86)');
  d.addColorStop(0.4, 'rgba(32,20,22,.92)');
  d.addColorStop(1, 'rgba(12,8,16,.97)');
  fleck(c, s('sitz'), d, 1, 0.9, 0.35);
  // Schwarze Luecke hinter dem Vordersitz
  fleck(
    c,
    [
      [150, 836],
      [200, 838],
      [210, 900],
      [204, 960],
      [150, 960],
    ],
    '#04040c',
    lerp(0, 0.0, t),
    2,
  );
};
const matte = (c) => {
  // Trittmatte: feine Kante mit Gluehen
  const p = [
    [180, 892],
    [240, 903],
    [300, 915],
    [360, 926],
    [420, 936],
    [470, 946],
    [520, 955],
    [560, 962],
    [580, 966],
    [592, 964],
    [600, 956],
    [602, 944],
  ];
  linie(c, p, '#1d120e', 2.6, { a: 0.7 });
  linie(
    c,
    p.map(([x, y]) => [x, y - 0.9]),
    '#8f745c',
    1.1,
    { a: 0.75, strich: [7, 1.2] },
  );
  linie(
    c,
    [
      [480, 946.6],
      [520, 954],
      [560, 961],
    ],
    '#c9a880',
    1.2,
    { a: 0.55 },
  );
  linie(
    c,
    [
      [602, 944],
      [599, 925],
      [592, 905],
      [586, 890],
    ],
    '#2a1a16',
    1.6,
    { a: 0.7 },
  );
};
const tunnelblau = (c) => {
  // beschattete Unterseite der Konsole neben dem Tunnel
  const g = c.createLinearGradient(660, 1200, 800, 1290);
  g.addColorStop(0, '#514c68');
  g.addColorStop(0.55, '#464868');
  g.addColorStop(0.7, '#283262');
  g.addColorStop(1, '#222c58');
  fleck(
    c,
    [
      [650, 1184],
      [784, 1256],
      [930, 1339],
      [1010, 1385],
      [1010, 1560],
      [916, 1474],
      [800, 1330],
      [694, 1232],
      [658, 1198],
    ],
    g,
    1,
    0.6,
    0,
  );
};
const tunnel = (c) => {
  flaeche(c, T.tunnel, { rund: 0.02, n: 60 });
  c.save();
  kurve(c, T.tunnel.p, true, 0.02);
  c.clip();
  // Schatten der Konsole oben, Sonnenflecken links und unten, Teppichkorn
  fleck(
    c,
    [
      [600, 846],
      [680, 800],
      [1010, 740],
      [1010, 960],
      [860, 960],
      [740, 920],
      [650, 880],
    ],
    '#5a3f42',
    0.45,
    12,
  );
  fleck(
    c,
    [
      [560, 852],
      [584, 850],
      [604, 882],
      [612, 900],
      [590, 902],
      [574, 884],
    ],
    '#9a7f82',
    0.2,
    7,
    0.1,
  );
  fleck(
    c,
    [
      [590, 930],
      [612, 946],
      [626, 990],
      [644, 1014],
      [650, 1060],
      [660, 1096],
      [690, 1112],
      [724, 1140],
      [752, 1166],
      [770, 1210],
      [782, 1268],
      [650, 1194],
      [636, 1112],
      [612, 1038],
    ],
    '#947a80',
    0.72,
    2.2,
    0.08,
  );
  fleck(
    c,
    [
      [668, 1060],
      [760, 1100],
      [900, 1180],
      [1010, 1260],
      [1010, 1395],
      [800, 1270],
      [760, 1190],
      [700, 1120],
    ],
    '#84584f',
    0.35,
    10,
  );
  const R = rng(77);
  for (let i = 0; i < 420; i++) {
    const x = 560 + R() * 440,
      y = 800 + R() * 560,
      l = 2 + R() * 5;
    linie(
      c,
      [
        [x, y],
        [x + l, y + l * 0.6],
      ],
      R() < 0.5 ? '#a98888' : '#4a3032',
      0.9,
      { a: 0.1 + R() * 0.16 },
    );
  }
  c.restore();
  linie(
    c,
    [
      [566, 850],
      [580, 896],
      [595, 936],
      [606, 984],
      [618, 1038],
      [640, 1112],
      [658, 1194],
    ],
    '#2e1d1c',
    1.6,
    { rund: 0.2, a: 0.7 },
  );
  linie(
    c,
    [
      [658, 1195],
      [784, 1266],
      [930, 1349],
    ],
    '#120e18',
    1.7,
    { rund: 0, a: 0.8 },
  );
  linie(
    c,
    [
      [658, 1193],
      [784, 1264],
      [930, 1347],
    ],
    '#c9b6bd',
    0.8,
    { rund: 0, a: 0.6 },
  );
};
const schlauch = (c) => {
  const p = [
    [548, 986],
    [580, 988],
    [620, 984],
    [660, 972],
    [690, 957],
    [718, 938],
    [742, 914],
    [764, 884],
    [782, 850],
    [796, 812],
  ];
  linie(c, p, '#03040b', 26, { kappe: 'butt' });
  linie(
    c,
    p.map(([x, y], i) => [x - i * 1.1, y - 12.4 + i * 0.35]),
    '#fff3dc',
    3,
    { a: 0.95 },
  );
  linie(
    c,
    p.map(([x, y], i) => [x - i * 1.1, y - 10.6 + i * 0.35]),
    '#6b5a4a',
    1,
    { a: 0.7 },
  );
};
// Stueck hinter der Bremsplatte, nur zu sehen, solange sie angehoben ist
const schlauchrest = (c) => {
  const p = [
    [514, 981],
    [530, 984],
    [550, 986.2],
  ];
  linie(c, p, '#03040b', 26, { kappe: 'butt' });
  linie(
    c,
    p.map(([x, y]) => [x, y - 12.6]),
    '#fff3dc',
    3,
    { a: 0.95, kappe: 'butt' },
  );
};
// Pedale: Trittflaeche mit Rillen; r = [x1, y1, x2, y2] je Rille
const pedal = (c, block, flaechen, rillen, col, w) => {
  fleck(c, block, '#12131b', 1, 0.3, 0.25);
  for (const [p, f] of flaechen) fleck(c, p, f, 1, 0.5, 0.2);
  for (const [x1, y1, x2, y2] of rillen) {
    linie(
      c,
      [
        [x1 + w, y1],
        [x2 + w, y2],
      ],
      '#0c0b12',
      w * 1.1,
      { a: 0.85 },
    );
    linie(
      c,
      [
        [x1, y1],
        [x2, y2],
      ],
      col,
      w,
      { a: 0.95 },
    );
  }
};
const rille = (n, a, b) => Array.from({ length: n }, (_, i) => a.map((v, j) => lerp(v, b[j], i / (n - 1))));
const gaspedal = (c) => {
  // Klotz: Stirn fast schwarz, rechte Seite etwas heller; darauf die graublaue Trittflaeche mit verwaschenen Rillen
  const P = (t) => t.split(' ').map((q) => q.split(',').map(Number));
  fleck(c, P('398,864 420,857 446,846 468,834 478,824 480,807 488,809 491,832 493,884 470,882 440,874 412,868'), '#231a18', 1, 1, 0.06);
  fleck(c, P('404,864 440,850 466,836 462,870 440,872 412,867'), '#150f10', 0.8, 2.4, 0.06);
  fleck(c, P('481,808 488,810 491,832 488,846 478,838 480,824'), '#3f363a', 0.9, 1.6, 0.06);
  flaeche(c, T.pedalA, { rund: 0.25 });
  fleck(c, T.pedalA.p, '#3b3842', 0.6, 1.2, 0.25);
  fleck(c, P('398,846 414,842 436,846 420,856 400,864'), '#1f2429', 0.6, 4);
  linie(c, P('436,850.6 456,842.6 470,835 478,828 481,814'), '#9c8c96', 1.1, { a: 0.75, bl: 0.4 });
  linie(c, P('402,863 420,857 436,850.6'), '#343a44', 1.2, { a: 0.8 });
  const R = rng(51);
  for (const [x1, y1, x2, y2] of [
    [410, 836, 404, 859],
    [419, 832, 413, 855],
    [428, 829, 423, 850],
    [437, 826, 432, 847],
    [446, 820, 442, 842],
    [455, 815, 452, 838],
    [464, 810, 462, 834],
    [472, 807, 472, 829],
  ]) {
    linie(
      c,
      [
        [x1 + 2, y1],
        [x2 + 2, y2],
      ],
      '#1b1924',
      2,
      { a: 0.75, bl: 0.5 },
    );
    const m = [lerp(x1, x2, 0.5) + (R() - 0.5), lerp(y1, y2, 0.5)];
    linie(c, [[x1, y1], m, [x2, y2]], '#a7a3b4', 1.5, { a: 0.55 + R() * 0.35, bl: 0.5 });
  }
};
// Obere Platte des Bremspedals: eigene Karte 40x70, weil sie sich beim Tritt nach unten legt
const bremsplatte = (c) => {
  fleck(
    c,
    [
      [2, 1],
      [30, 1],
      [38, 6],
      [39.4, 56],
      [30, 64],
      [5, 69],
      [1, 64],
    ],
    '#45444f',
    1,
    0.4,
    0.14,
  );
  fleck(
    c,
    [
      [1, 1],
      [29, 1],
      [30, 54],
      [4, 63],
      [1, 62],
    ],
    '#24222c',
    1,
    0.5,
    0.06,
  );
  fleck(
    c,
    [
      [31, 3],
      [38, 8],
      [39, 55],
      [32, 60],
    ],
    '#55535f',
    0.9,
    1,
  );
  fleck(
    c,
    [
      [4, 62],
      [30, 54],
      [38, 56],
      [29, 65],
      [6, 69],
    ],
    '#545a68',
    0.9,
    1,
  );
  for (let i = 0; i < 7; i++) {
    const x = 3 + i * 4;
    linie(
      c,
      [
        [x + 1.8, 3],
        [x + 2, 60 - i * 1.3],
      ],
      '#0c0b12',
      1.7,
    );
    linie(
      c,
      [
        [x, 2.6],
        [x + 0.2, 60 - i * 1.3],
      ],
      '#efebf2',
      1.9,
    );
  }
};
const bremse = (c) => {
  fleck(
    c,
    [
      [456, 1037],
      [470, 1026],
      [500, 1008],
      [530, 990],
      [548, 976],
      [560, 977],
      [565, 985],
      [567, 1010],
      [559, 1025],
      [540, 1041],
      [510, 1061],
      [480, 1081],
      [472, 1089],
      [464, 1085],
      [456, 1077],
    ],
    '#17161e',
    1,
    0.5,
    0.25,
  );
  fleck(
    c,
    [
      [466, 1030],
      [500, 1009],
      [544, 981],
      [552, 984],
      [551, 1008],
      [540, 1026],
      [500, 1052],
      [470, 1074],
    ],
    '#2a2932',
    1,
    1,
    0.2,
  );
  fleck(
    c,
    [
      [472, 1072],
      [500, 1054],
      [540, 1028],
      [554, 1010],
      [562, 1010],
      [554, 1026],
      [510, 1057],
      [476, 1080],
    ],
    '#3d3e4a',
    0.9,
    1.4,
    0.2,
  );
  fleck(
    c,
    [
      [549, 981],
      [559, 980],
      [564, 990],
      [565, 1008],
      [557, 1020],
      [551, 1010],
    ],
    '#4c4a56',
    1,
    1.2,
  );
  fleck(
    c,
    [
      [457.6, 1040],
      [464, 1036],
      [464, 1074],
      [458.6, 1074],
    ],
    '#6a4c46',
    0.9,
    0.7,
    0.1,
  );
  fleck(
    c,
    [
      [458, 1074],
      [472, 1072],
      [482, 1072],
      [474, 1088],
      [464, 1085],
    ],
    '#08070b',
    0.95,
    1.2,
  );
  linie(
    c,
    [
      [457, 1040],
      [456.6, 1072],
    ],
    '#0a0a10',
    1.4,
  );
  for (const [x1, y1, x2, y2] of rille(12, [475, 1033, 476, 1070], [541, 984, 545, 1019])) {
    linie(
      c,
      [
        [x1 + 1.9, y1],
        [x2 + 1.9, y2],
      ],
      '#0a0910',
      1.8,
    );
    linie(
      c,
      [
        [x1, y1],
        [x2, y2],
      ],
      '#dcd8e0',
      1.9,
    );
  }
};

// ---------- Armaturen ----------

// ---------- Mittelkonsole ----------
const glut = (c) => {
  // Spiegelung der Sonne in der Zierleiste: weisser Kern, goldbrauner Hof, links unten ein gestreckter Glanz auf der Kante
  const P = (t) => t.split(' ').map((q) => q.split(',').map(Number)),
    g = c.createRadialGradient(42, 40, 1, 40, 40, 39);
  for (const [q, col] of [
    [0, 'rgba(255,255,252,1)'],
    [0.22, 'rgba(255,254,242,1)'],
    [0.36, 'rgba(252,238,196,.92)'],
    [0.52, 'rgba(196,158,88,.62)'],
    [0.74, 'rgba(124,90,44,.3)'],
    [1, 'rgba(100,72,40,0)'],
  ])
    g.addColorStop(q, col);
  c.fillStyle = g;
  c.fillRect(0, 0, 80, 80);
  linie(c, P('16,44 24,53 34,63'), '#5a4210', 3, { a: 0.55, bl: 1.4 });
  linie(c, P('14,48 22,55 31,64'), '#fdeeb0', 2, { a: 0.95, bl: 0.5 });
};
// Letzte zwei Bilder: der Wagen reisst herum, Armaturenbrett und Konsole stehen fast hochkant.
// Diese Ansicht ist eigens gemalt (Bildpunkte 720x1280), weil die Flaechen dann von oben zu sehen sind.
// ---------- letztes Bild des Schwenks ----------
// Dach aus der starken Schraegsicht, in Bildkoordinaten gemalt
// Sonne auf der Frontscheibe im selben Bild
const blendung = (c) => {
  const p = [
    [-10, 0],
    [60, 42],
    [160, 118],
    [272, 204],
    [374, 282],
    [430, 372],
    [500, 412],
    [620, 486],
    [730, 556],
    [730, -10],
    [-10, -10],
  ];
  c.save();
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.clip();
  const g = c.createLinearGradient(0, 0, 0, 560);
  for (const [q, col] of [
    [0, '#5fb9f1'],
    [0.18, '#76dcf8'],
    [0.42, '#9dfcff'],
    [0.62, '#d9ffff'],
    [0.8, 'rgba(240,255,252,.6)'],
    [1, 'rgba(240,255,240,.4)'],
  ])
    g.addColorStop(q, col);
  c.fillStyle = g;
  c.fillRect(-10, -10, 740, 580);
  fleck(
    c,
    [
      [-10, -10],
      [120, -10],
      [220, 80],
      [170, 120],
      [60, 44],
    ],
    '#8df3f6',
    0.7,
    26,
  );
  fleck(
    c,
    [
      [180, -10],
      [548, -10],
      [560, 50],
      [420, 90],
      [300, 60],
    ],
    '#4fa8ee',
    0.6,
    30,
  );
  fleck(
    c,
    [
      [300, 150],
      [560, 90],
      [610, 250],
      [520, 330],
      [420, 330],
    ],
    '#b4ffff',
    0.8,
    34,
  );
  // blauer Himmel rechts neben dem Lichtstreifen
  const b = c.createLinearGradient(640, 0, 640, 340);
  for (const [q, col] of [
    [0, '#2f74cf'],
    [0.35, '#3c84e4'],
    [0.75, '#5aa4ec'],
    [1, '#9fd4f6'],
  ])
    b.addColorStop(q, col);
  fleck(
    c,
    [
      [546, -10],
      [552, 44],
      [586, 70],
      [604, 140],
      [616, 210],
      [634, 250],
      [634, 310],
      [650, 340],
      [740, 330],
      [740, -10],
    ],
    b,
    0.95,
    5,
  );
  fleck(
    c,
    [
      [690, -10],
      [740, -10],
      [740, 24],
    ],
    '#1c57ae',
    0.7,
    6,
  );
  // Wolke
  fleck(
    c,
    [
      [540, 372],
      [566, 338],
      [600, 330],
      [640, 336],
      [672, 328],
      [700, 346],
      [740, 346],
      [740, 400],
      [560, 400],
    ],
    '#fbffff',
    0.95,
    4,
  );
  fleck(
    c,
    [
      [448, 366],
      [500, 380],
      [560, 420],
      [520, 416],
      [470, 392],
    ],
    '#7cc4ee',
    0.6,
    8,
  );
  c.restore();
  fleck(
    c,
    [
      [404, 318],
      [450, 350],
      [462, 384],
      [440, 384],
      [420, 356],
    ],
    '#8b96a8',
    0.65,
    4,
  );
};
// hintere Seitenscheibe neben der Kopfstuetze, nur im letzten Bild zu sehen
// ---------- Fahrersitz ----------

// ---------- Vordersitz unten links ----------

// ---------- Handy und Geldschein ----------
// Metallgriff neben dem Sitz
const griff = (c) => {
  // Chromhebel am Ruecksitz: links gruengrau, rechts violett gespiegelt, scharfe weisse Kante
  const P = (t) => t.split(' ').map((q) => q.split(',').map(Number)),
    g = c.createLinearGradient(4, 0, 70, 0);
  for (const [q, col] of [
    [0, '#474a4a'],
    [0.45, '#575c58'],
    [0.7, '#6d6d7e'],
    [0.85, '#4a4868'],
    [1, '#2c2a44'],
  ])
    g.addColorStop(q, col);
  const form = P('1,11 20,5 46,1.6 61,1 68,8 71,19 63,29 44,35 20,38 2,38');
  fleck(c, form, g, 1, 0.5, 0.12);
  fleck(c, P('4,28 30,27 56,24 66,22 60,30 40,36 4,39'), '#26262a', 0.65, 3);
  fleck(c, P('22,10 44,6 58,7 56,16 36,18 20,17'), '#8c8f98', 0.55, 4);
  linie(c, P('1,11 20,5 46,1.6 61,1 68,8 71,19'), '#e9ebee', 1.3, { rund: 0.12, a: 0.95 });
  fleck(c, P('54,9 58,9 58,13 54,13'), '#ffffff', 0.95, 0.8);
};

// ---------- eigene Bahnen (am Original je Bild abgelesen, Bildpunkte 720x1280) ----------
// Handy: Bildschirmecken links oben, rechts oben, rechts unten, links unten
const HANDY = [
  [0, [41, 853], [124, 822], [145, 940], [37, 998]],
  [3, [33, 871], [121, 837], [139.5, 960], [23, 1026]],
  [6, [16, 900], [110, 863], [126, 1008], [1, 1082]],
  [9, [-11, 929], [90, 891], [105, 1065], [-28, 1141]],
  [11, [-30, 951], [76, 909], [87, 1105], [-47, 1178]],
  [13, [-37, 975], [73, 931], [88, 1144], [-52, 1225]],
  [15, [-33, 1000], [81, 953], [101, 1183], [-45, 1273]],
  [17, [-19, 1026], [99, 972], [126, 1226.8], [-32.5, 1335.9]],
  [18, [-5, 1036], [110, 983], [142.6, 1255], [-17.6, 1367.8]],
  [19, [11, 1046], [127, 994], [166.2, 1276], [-0.7, 1393.7]],
  [20, [31, 1055], [143, 1002], [195.9, 1300.1], [19.1, 1425.4]],
  [21, [55, 1067], [168, 1011], [237.9, 1327.3], [49.5, 1464.4]],
  [22, [83, 1079], [194, 1025], [281.4, 1364.2], [83, 1511.4]],
  [23, [100, 1105], [218, 1040], [318, 1396.8], [112.5, 1550.1]],
  [24, [127, 1136], [252, 1062], [360, 1425], [132, 1594]],
  [25, [208, 1179], [335, 1112], [452, 1475], [211, 1628]],
  [26, [353, 1249], [476, 1211], [590, 1590], [370, 1690]],
];
// Geldschein, haengt am Faden vom Innenspiegel und pendelt beim Bremsen nach vorn
const SCHEIN = [
  [0, [158, 212], [214, 194], [214, 227], [158, 243]],
  [4, [152, 205], [210, 186], [210, 221], [152, 238]],
  [6, [147, 200], [206, 180], [206, 216], [147, 233]],
  [8, [142, 195], [203, 174], [203, 210], [142, 230]],
  [10, [136, 168], [195, 142], [195, 181], [136, 202]],
  [12, [137, 162], [198, 131], [203, 172], [141, 201]],
  [14, [156, 176], [218, 119], [232, 157], [167, 211]],
  [16, [186, 185], [240, 102], [263, 133], [207, 211]],
  [18, [207, 180], [256, 92], [285, 116], [232, 206]],
  [20, [215, 180], [265, 92], [294, 116], [240, 205]],
  [22, [211, 181], [267, 99], [293, 127], [234, 208]],
  [24, [185, 115], [255, 27], [279, 57], [209, 145]],
  [26, [192, 105], [257, 10], [280, 37], [214, 130]],
  [28, [212, 136], [266, 35], [296, 61], [240, 161]],
  [30, [232, 162], [278, 65], [310, 85], [261, 183]],
  [32, [242, 176], [287, 80], [318, 100], [272, 198]],
  [34, [241, 206], [287, 115], [316, 136], [268, 227]],
  [35, [237, 249], [283, 169], [311, 188], [262, 271]],
  [36, [228, 320], [269, 247], [295, 269], [252, 339]],
  [37, [213, 395], [248, 334], [271, 350], [235, 410]],
];
// Sonnenglanz auf der Zierleiste der Konsole: x, y, Radius, Staerke
const GLUT = [
  [0, 640, 660, 9, 0],
  [5, 652, 664, 10, 0],
  [6, 658, 667, 11, 0.8],
  [8, 673, 677, 14, 1],
  [10, 700, 678, 27, 1],
  [12, 715, 685, 35, 1],
  [14, 717, 700, 35, 1],
  [17, 720, 727, 30, 1],
  [20, 720, 748, 25, 0.9],
  [22, 722, 755, 18, 0.7],
  [24, 724, 740, 14, 0],
  [29, 724, 752, 14, 0],
  [30, 720, 757, 18, 0.8],
  [32, 717, 760, 20, 1],
  [34, 712, 772, 22, 1],
  [35, 704, 797, 20, 1],
  [36, 622, 869, 12, 0.7],
  [37, 600, 900, 8, 0],
];
const MAST = [
  [0, 1000],
  [8, 713],
  [11, 661],
  [14, 609],
  [17, 557],
  [20, 510],
  [24, 453],
  [28, 405],
  [32, 357],
  [34, 335],
  [35, 322],
  [36, 310],
  [37, 296],
];
// Bremsplatte: links oben, rechts oben, rechts unten, links unten; ab Bild 9 liegt sie auf dem Pedal
const BREMSE = [
  [0, [468, 819], [497, 793], [502, 843], [470, 869]],
  [4, [473, 833], [502, 806], [508, 857], [475, 886]],
  [7, [479, 849], [508, 821], [514, 877], [480, 906]],
  [8, [492, 861], [522, 852], [530, 897], [495, 929]],
  [9, [505, 881], [533, 868], [544, 915], [509, 943]],
  [10, [510, 884], [539, 872], [549, 920], [513, 947]],
  [14, [512, 907], [542, 896], [553, 944], [515, 969]],
  [17, [508, 921], [537, 913], [548, 962], [513, 990]],
  [20, [504, 931], [534, 922], [545, 974], [510, 1002]],
  [24, [527, 937], [556, 929], [567, 971], [533, 990]],
  [28, [522, 944], [551, 936], [562, 975], [530, 996]],
  [32, [512, 958], [543, 949], [554, 1000], [516, 1016]],
  [34, [512, 967], [541, 960], [550, 990], [517, 1013]],
  [35, [508, 985], [536, 979], [546, 1016], [512, 1034]],
  [36, [500, 1010], [527, 1004], [538, 1050], [503, 1062]],
  [37, [480, 1028], [506, 1022], [510, 1062], [482, 1070]],
];
const BANK = [
  [0, 47],
  [8, 43],
  [14, 31],
  [17, 26],
  [20, 19],
  [24, 17],
  [28, 16],
  [32, 14],
  [34, 9],
  [35, 5],
  [36, 1],
  [37, -2],
];
const BAUM = [
  [0, 130],
  [8, 112],
  [14, 82],
  [17, 58],
  [20, 34],
  [24, 20],
  [28, 8],
  [32, 0],
  [36, -8],
  [37, -10],
];
// Griff neben dem Sitz unten links: Spitze x, y, Groesse
const GRIFF = [
  [0, 80, 808, 1],
  [4, 69.3, 826, 1.04],
  [8, 51, 858.6, 1.12],
  [12, 25.6, 886, 1.2],
  [16, 19.5, 913.5, 1.25],
  [20, 14, 921.5, 1.25],
  [22, 0, 920, 1.25],
  [24, -14, 916, 1.2],
  [29, -14, 914, 1.2],
  [32, 15.6, 920, 1.2],
  [35, 27.6, 944, 1.2],
  [36, 40, 959, 1.1],
  [37, 55.6, 944, 0.95],
];
// Tasche hinter dem Griff, kommt am Ende ins Bild: Spitze x, y
const TASCHE = [
  [0, -20, 880],
  [24, 2, 880],
  [30, 19, 882],
  [33, 28, 883],
  [34, 35, 887],
  [35, 46, 893],
  [36, 64, 902],
  [37, 95, 898],
];
const spur = (S, f) => {
  let j = 0;
  while (j < S.length - 2 && S[j + 1][0] <= f) j++;
  const u = clamp((f - S[j][0]) / (S[j + 1][0] - S[j][0]));
  return S[j].slice(1).map((v, i) => (Array.isArray(v) ? v.map((w, k) => lerp(w, S[j + 1][i + 1][k], u)) : lerp(v, S[j + 1][i + 1], u)));
};

// ---------- Zusammenbau ----------
// Lagen von hinten nach vorn; die Figur hat renderOrder 17
export function dalesAuto(look) {
  const R = new Raum(BAHN, look, NACH);
  const E = EB;
  R.lage('aussen', E.aussen, [60, -100, 820, 720], 1, aussen);
  R.lage('wolkenbank', E.aussen, [420, 320, 470, 90], 1.05, wolkenbank, { schub: (t) => [0, spur(BANK, t * 30)[0]] });
  R.lage('himmelende', E.aussen, [300, 60, 520, 460], 1.06, himmelende, { lebt: true, stell: 'aussen' });
  R.lage('baeume', E.aussen, [200, 400, 690, 90], 1.08, baeume, { schub: (t) => [spur(BAUM, t * 30)[0], 0] });
  R.lage('haeuser', E.aussen, [200, 470, 690, 160], 1.12, haeuser);
  R.lage('boden', E.boden3, [-300, 700, 1200, 820], 2, boden, { S: 1.5 });
  R.lage('bodenschatten', E.boden3, [50, 750, 720, 520], 2.1, bodenschatten, { S: 1.2, lebt: true, stell: 'boden' });
  R.lage('matte', E.boden3, [170, 880, 450, 100], 2.2, matte, { S: 2.4, stell: 'boden' });
  R.lage('tuer', E.tuer_oben, [120, 390, 600, 460], 3, tuer, { S: 2.4 });
  R.lage('tuerlicht', E.tuer_oben, [490, 670, 100, 140], 3.05, tuerlicht, { stell: 'tuer', schub: (t) => [lerp(2, 10, ss(0.36, 1.0, t)), 0] });
  R.lage('tuersaum', E.tuer_oben, [230, 500, 170, 70], 3.02, tuersaum, { S: 3, lebt: true, stell: 'tuer' });
  R.lage('tuerbogen', E.tuer_oben, [464, 716, 70, 34], 3.07, tuerbogen, { S: 3, stell: 'tuer' });
  R.lage('tuerluft', E.tuer_oben, [370, 575, 90, 30], 3.2, tuerluft, { S: 3, stell: 'tuer' });
  R.lage('tuerfuss', E.tuer_oben, [230, 750, 430, 110], 3.1, tuerfuss, { stell: 'tuer' });
  R.lage('fusswand', E.tuer_oben, [480, 806, 146, 104], 4.02, fusswand, { stell: 'tuer' });
  R.lage('tunnelblau', E.tunnel, [640, 1170, 380, 400], 3.9, tunnelblau, { S: 1 });
  R.lage('tunnel', E.tunnel, [540, 730, 480, 680], 4, tunnel);
  R.lage('tuerschwelle', E.tuer_oben, [560, 726, 134, 120], 4.05, tuerschwelle, { S: 2.4, stell: 'tuer' });
  R.lage('gaspedal', E.pedal1, [380, 780, 130, 120], 5, gaspedal, { S: 2.4 });
  R.karte('vorbei', 170, 44, 1.2, vorbei, { S: 2.4 });
  R.karte('bremsplatte', 40, 70, 5.5, bremsplatte, { S: 4 });
  R.lage('schlauch', E.schlauch, [500, 790, 320, 220], 5.4, schlauch, { S: 2.4 });
  R.lage('schlauchrest', E.schlauch, [500, 950, 70, 60], 5.39, schlauchrest, { S: 2.4, stell: 'schlauch' });
  R.lage('bremse', E.pedal3, [444, 960, 140, 140], 5.6, bremse, { S: 2.6 });
  R.lage('saeule', E.saeule, [380, 520, 226, 210], 6, saeule, { S: 2.4 });
  R.lage('saeulenschatten', E.saeule, [380, 520, 130, 150], 6.1, saeulenschatten, { S: 2.4, lebt: true, stell: 'saeule' });
  R.lage('kasten', E.kasten, [566, 560, 116, 200], 6.2, kasten, { S: 2.4 });
  R.lage('ring', E.ring, [618, 624, 46, 48], 6.4, ring, { S: 3 });
  R.lage('instrumente', E.instr, [500, 390, 280, 220], 7, instrumente, { S: 3.4 });
  R.lage('zeiger', E.instr, [530, 430, 160, 100], 7.2, zeigerlage, { S: 3, lebt: true, stell: 'instrumente' });
  R.lage('rad', E.rad, [316, 428, 160, 234], 7.6, rad, { S: 2.4 });
  R.lage('dach', E.dach, [-300, -420, 780, 720], 10, dach);
  R.lage('rahmen', E.rahmen, [300, -420, 200, 730], 11, rahmen, { S: 3 });
  R.lage('rahmendunst', E.rahmen, [390, -420, 90, 720], 11.1, rahmendunst, { stell: 'rahmen' });
  R.lage('saeuleA', E.saeuleA, [-420, 220, 1060, 230], 6.9, saeuleA, { S: 1.8 });
  R.lage('saeulenfuss', E.saeuleA, [530, 350, 230, 190], 6.88, saeulenfuss, { stell: 'saeuleA' });
  R.lage('lampen', E.lampen, [160, -40, 250, 310], 13, lampen, { S: 2.4 });
  R.lage('halter', E.lampen, [255, 30, 145, 225], 13.1, halter, { S: 3, lebt: true, stell: 'lampen' });
  R.lage('blende', E.blende, [250, 110, 180, 170], 14, blende, { S: 3 });
  R.lage('spiegel', E.spiegel, [90, 130, 210, 165], 15, spiegel, { S: 2.4 });
  // Konsole rechts
  R.lage('tafel', E.tablet, [600, 40, 210, 370], 7.8, tafel);
  R.lage('konsole', E.kplatte, [590, 440, 420, 460], 8, konsole, { S: 2.4, lebt: true });
  R.lage('dashhinten', E.lueftung, [620, 400, 350, 170], 7.9, dashhinten, { stell: 'dash' });
  R.lage('dash', E.lueftung, [590, 180, 390, 330], 8.2, dash, { S: 2.4 });
  R.lage('stegrot', E.lueftung, [655, 415, 20, 42], 8.25, stegrot, { S: 3, lebt: true, stell: 'dash' });
  R.lage('knopf1', E.knopf1, [600, 536, 56, 64], 8.4, knopf1, { S: 3, lebt: true });
  R.lage('knopf2', E.knopf2, [646, 556, 66, 76], 8.5, knopf2, { S: 3, lebt: true });
  R.karte('blendung', 720, 560, 1.3, blendung, { S: 1 });
  R.karte('dachende', 440, 390, 10.5, dachende, { S: 2 });
  R.karte('schwenk', 220, 980, 8.7, schwenk, { S: 1.6, lebt: true });
  R.karte('schwenktuer', 260, 300, 6.3, schwenktuer, { S: 2.4, lebt: true });
  R.karte('endfenster', 490, 260, 1.35, endfenster, { S: 2.4 });
  R.karte('endsaeule', 400, 240, 6.95, endsaeule, { S: 2.4 });
  // Sitz
  R.lage('hinten', E.wange, [-260, 220, 470, 920], 15.1, hinten, { S: 1.4, stell: 'wange' });
  R.lage('saeuleC', E.wange, [-160, 200, 200, 270], 15.14, saeuleC, { stell: 'wange' });
  R.lage('clips', E.wange, [-24, 226, 80, 50], 15.15, clips, { S: 2.4, stell: 'wange' });
  R.lage('schale', E.schale, [20, 780, 370, 180], 15.2, schale);
  R.lage('lehne', E.wange, [-20, 330, 290, 430], 15.4, lehne, { stell: 'wange' });
  R.lage('lehnenschatten', E.wange, [-20, 330, 290, 430], 15.5, lehnenschatten, { S: 1, lebt: true, stell: 'wange' });
  R.lage('sitz', E.sitz, [50, 670, 380, 220], 15.7, sitz);
  R.lage('wange', E.wange, [-160, 320, 310, 500], 15.8, wange, { stell: 'wange' });
  R.lage('wangenlicht', E.wange, [-20, 370, 130, 190], 15.9, wangenlicht, { lebt: true, stell: 'wange' });
  R.lage('fond', E.wange, [-260, 340, 330, 600], 15.95, fond, { S: 1.4, lebt: true, stell: 'wange' });
  R.lage('kopf', E.wange, [-80, 240, 210, 150], 16, kopfstuetze, { stell: 'wange' });
  R.lage('hebel', E.sitz, [84, 740, 106, 110], 16.2, hebel, { S: 2.4, stell: 'sitz' });
  // vor der Figur
  R.lage('vordersitz', E.vorn0, [-200, 800, 530, 560], 18, vordersitz);
  R.karte('heckscheibe', 150, 490, 15.146, endheck, { S: 2 });
  R.karte(
    'tasche',
    100,
    100,
    15.12,
    (c) =>
      fleck(
        c,
        [
          [0, 0],
          [40, 0],
          [100, 42],
          [55, 78],
          [0, 98],
        ],
        '#22212b',
        1,
        1,
      ),
    { S: 1.6 },
  );
  R.karte('griff', 72, 40, 15.97, griff, { S: 2.4 });
  R.karte('handyschatten', 120, 190, 18.9, handyschatten, { S: 1 });
  R.karte('handyrand', 100, 172, 19, handyrand, { S: 3 });
  R.karte('handy', 100, 172, 19.1, handy, { S: 4, lebt: true });
  R.karte('faden', 60, 6, 19.4, faden, { S: 3 });
  R.karte('schein', 100, 52, 19.5, schein, { S: 4 });
  R.karte('glut', 80, 80, 8.8, glut, { S: 2 });
  R.lage('mast', E.aussen, [-6, 330, 14, 156], 1.1, mast, { S: 3, schub: (t) => [spur(MAST, t * 30)[0], 0] });
  const blickZurueck = scheibenblick(R);
  const zeit = R.zeit.bind(R);
  R.zeit = (t) => {
    zeit(t);
    const f = t * 30;
    // Geldschein am Faden
    const S = spur(SCHEIN, f);
    R.stelle('schein', S);
    const a = R.punkt('spiegel', 215, 252),
      b = [(S[0][0] + S[1][0]) / 2, (S[0][1] + S[1][1]) / 2],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      n = [(-(b[1] - a[1]) / l) * 1.6, ((b[0] - a[0]) / l) * 1.6];
    R.stelle('faden', [
      [a[0] - n[0], a[1] - n[1]],
      [b[0] - n[0], b[1] - n[1]],
      [b[0] + n[0], b[1] + n[1]],
      [a[0] + n[0], a[1] + n[1]],
    ]);
    // Handy: Bildschirm, darunter das Gehaeuse und sein Schatten
    const H = spur(HANDY, f),
      g = Math.hypot(H[1][0] - H[0][0], H[1][1] - H[0][1]) / 90,
      am = f < 26.4 ? 1 : 0;
    R.stelle('handy', H);
    R.stelle('handyrand', [
      [H[0][0] - 3.4 * g, H[0][1] - g],
      [H[1][0] + 3 * g, H[1][1] - 1.6 * g],
      [H[2][0] + 6 * g, H[2][1] + 5 * g],
      [H[3][0] - 3 * g, H[3][1] + 13 * g],
    ]);
    R.stelle('handyschatten', [
      [H[0][0] - 4 * g, H[0][1] + 6 * g],
      [H[1][0] + 16 * g, H[1][1] + 10 * g],
      [H[2][0] + 20 * g, H[2][1] + 14 * g],
      [H[3][0] - 2 * g, H[3][1] + 24 * g],
    ]);
    for (const k of ['handy', 'handyrand', 'handyschatten']) R.deck(k, am);
    const [gx, gy, gr, ga] = spur(GLUT, f);
    R.stelle('glut', [
      [gx - gr, gy - gr],
      [gx + gr, gy - gr],
      [gx + gr, gy + gr],
      [gx - gr, gy + gr],
    ]);
    R.deck('glut', ga);
    // Wagen, der draussen vorbeifaehrt (Bild 3 bis 5)
    const vx = 433 - 152 * (f - 3),
      vy = 430 + 2.4 * (f - 3);
    R.stelle('vorbei', [
      [vx, vy - 9],
      [vx + 170, vy - 6],
      [vx + 170, vy + 38],
      [vx, vy + 35],
    ]);
    R.deck('vorbei', f > 2.5 && f < 5.5 ? 1 : 0);
    // Bremsplatte
    R.stelle('bremsplatte', spur(BREMSE, f));
    R.deck('schlauchrest', f < 12 ? 1 : 0);
    // Schwenk am Schluss
    const sw = f > 35.4 ? 1 : 0;
    const feld = (name, x, y, w, h) =>
      R.stelle(name, [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ]);
    feld('schwenktuer', 340, 540, 260, 300);
    feld('endfenster', 240, 340, 490, 260);
    feld('endsaeule', 330, 360, 400, 240);
    R.deck('schwenktuer', sw);
    for (const k of ['saeule', 'saeulenschatten']) R.deck(k, 1 - sw);
    R.stelle('schwenk', [
      [500, 300],
      [720, 300],
      [720, 1280],
      [500, 1280],
    ]);
    R.deck('schwenk', sw);
    // letztes Bild: Dach und Frontscheibe aus der Schraegsicht
    const ende = f > 36.5 ? 1 : 0;
    R.stelle('blendung', [
      [0, 0],
      [720, 0],
      [720, 560],
      [0, 560],
    ]);
    R.stelle('dachende', [
      [0, 0],
      [440, 0],
      [440, 390],
      [0, 390],
    ]);
    R.stelle('heckscheibe', [
      [0, 0],
      [150, 0],
      [150, 490],
      [0, 490],
    ]);
    for (const k of ['blendung', 'dachende', 'heckscheibe', 'endfenster', 'endsaeule']) R.deck(k, ende);
    R.deck('saeuleA', 1 - ende);
    for (const k of ['dach', 'rahmen', 'lampen', 'halter', 'blende', 'spiegel']) R.deck(k, 1 - ende);
    R.deck('kasten', 1 - sw);
    for (const k of ['dash', 'dashhinten', 'stegrot', 'konsole', 'knopf1', 'knopf2', 'tafel', 'glut', 'ring'])
      if (sw) R.deck(k, 0);
      else if (k !== 'glut') R.deck(k, 1);
    // Bild 38: die Kamera ist draussen
    const draussen = f > 37.5 ? 1 : 0;
    blickZurueck(draussen);
    for (const k of ['vordersitz', 'schein']) R.deck(k, 1 - draussen);
    R.deck('baeume', clamp((f - 6) / 7));
    const [tx, ty] = spur(TASCHE, f);
    R.stelle('tasche', [
      [tx - 100, ty - 42],
      [tx, ty - 42],
      [tx, ty + 58],
      [tx - 100, ty + 58],
    ]);
    R.deck('clips', f > 32.6 && f < 36.5 ? 1 : 0);
    R.deck('saeuleC', f > 34.5 && f < 36.5 ? 1 : 0);
    R.deck('himmelende', f > 32.5 ? 1 : 0);
    R.deck('wolkenbank', f > 32.5 ? 0 : 1);
    R.deck('saeulenfuss', f > 32.5 && f < 36.5 ? 1 : 0);
    R.deck('fond', 1);
    R.deck('rahmendunst', f > 35.5 && f < 36.5 ? 1 : 0);
    R.deck('faden', f < 34.5 ? 1 : 0);
    const [x, y, k] = spur(GRIFF, f);
    R.stelle('griff', [
      [x - 66 * k, y - 4 * k],
      [x - 8 * k, y - 22 * k],
      [x + 6 * k, y + 8 * k],
      [x - 54 * k, y + 28 * k],
    ]);
  };
  return R;
}
