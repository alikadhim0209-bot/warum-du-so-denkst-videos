// Gemalter Innenraum als gestaffelte Ebenen (2.5D). Koordinaten = Pixel im 720x1280-Bild
import { canvasTex, rng, lerp, clamp, ss } from './engine.js';
import { Raum, flaeche, fleck, linie, kurve } from './mal.js';
import { T, EB, BAHN } from './innenmasse.js';
import { NACH, ABGLEICH } from './innenabgleich.js';
import { scheibenblick } from './scheibenblick.js';
import { dach, lampen, halter, blende, spiegel } from './innenoben.js';
import { aussen, wolkenbank, saeuleA, rahmen, vorbei, himmelende, saeulenfuss, rahmendunst } from './innendraussen.js';
import { schwenk, schwenktuer, endfenster, endsaeule, endheck, endhaube } from './innenschwenk.js';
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
// Unterkante des Mitteltunnels: im Bild steigt sie immer nach rechts an; je Bild die Steigung in Malkoordinaten
const TUNNELKANTE = [
  [0, 0.66],
  [6, 0.22],
  [10, 0],
  [14, -0.18],
  [17, -0.36],
  [20, -0.49],
  [22, -0.57],
  [35, -0.57],
  [36, -0.4],
];
const kantenlinie = (t) => {
  const k = spur(TUNNELKANTE, t * 30)[0],
    [x, y] = [662, 1199];
  return { k, x, y, an: (d, h = 0) => [x + d, y + d * k + h] };
};
// beschatteter Kasten der Konsole darunter: an der Ecke tiefblau, dann blaugrau
const tunnelkasten = (c, t) => {
  const f = t * 30,
    { x, y, an } = kantenlinie(t),
    q = lerp(0.6, 0, clamp(f / 12)), // zu Beginn liegt die Unterkante steiler
    farben = f < 8 ? ['#28405f', '#2f4a68', '#34506f'] : f < 24 ? ['#444a66', '#484b66', '#484559'] : ['#212b62', '#2c3566', '#474763'],
    g = c.createLinearGradient(x, y, x + 52, y - 10);
  farben.forEach((v, i) => g.addColorStop([0, 0.45, 0.85][i], v));
  fleck(
    c,
    [
      an(-2),
      an(260),
      [x + 260, y + 90 + 260 * q],
      [x + 130, y + 62 + 130 * q],
      [x + 60, y + 34 + 60 * q],
      [x + 30, y + 24 + 30 * q],
      [x + 11, y + 9 + 11 * q],
    ],
    g,
    1,
    0.7,
    0.04,
  );
};
const tunnelkante = (c, t) => {
  const { k, x, y, an } = kantenlinie(t);
  // Teppich zwischen der festen Malflaeche und der Kante
  const m = c.createLinearGradient(x, y - 40, x + 120, y);
  m.addColorStop(0, '#6d5a66');
  m.addColorStop(0.35, '#745f68');
  m.addColorStop(1, '#6d5660');
  if (k > -0.56) fleck(c, [[x - 1, y - 2], [x + 10, y - 12], [x + 260, y - 162], an(260), an(0)], m, 1, 0.5, 0);
  fleck(c, [[x - 4, y - 14], [x + 4, y - 26], [x + 26, y - 14 + 26 * k], an(22), an(0)], '#5f4a5c', 0.35, 3);
  linie(c, [an(0, -0.4), an(30, -0.4)], '#120e18', 2, { a: 0.85, bl: 0.2 });
  linie(c, [an(4, 1.4), an(34, 1.2)], '#a99aa6', 0.8, { a: 0.5 });
  linie(c, [an(28, -0.6), an(230, -0.6)], '#b9a8b2', 1, { a: 0.45, bl: 0.2 });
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
};
const schlauch = (c, t) => {
  // im letzten Bild vor dem Schnitt endet der Schlauch rechts hinter dem Pedal
  c.save();
  c.beginPath();
  c.rect(t * 30 > 35.5 ? 655 : 400, 700, 500, 400);
  c.clip();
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
  c.restore();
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
  const P = (t) => t.split(' ').map((q) => q.split(',').map(Number)),
    g = c.createLinearGradient(0, 0, 0, 70);
  g.addColorStop(0, '#62555f');
  g.addColorStop(0.55, '#565059');
  g.addColorStop(1, '#434854');
  fleck(c, P('0.6,1 30,1 38.5,4 39.4,64 30,66 5,69 0.6,66'), g, 1, 0.5, 0.1);
  fleck(c, P('1,1 30,1 30.5,53 4,59 1,59'), '#241d28', 1, 0.7, 0.05);
  linie(c, P('38,5 39,60'), '#7d747c', 0.9, { a: 0.5, bl: 0.4 });
  for (let i = 0; i < 7; i++) {
    const x = 2 + i * 4.35,
      y = 58 - i * 0.9;
    linie(
      c,
      [
        [x + 2, 2],
        [x + 2.3, y - 1],
      ],
      '#0d0910',
      1.7,
      { bl: 0.3 },
    );
    linie(
      c,
      [
        [x, 1.6],
        [x + 0.3, y],
      ],
      i < 6 ? '#dcd4dc' : '#c6bcc6',
      1.75,
      { rund: 0.05 },
    );
  }
};
const bremse = (c) => {
  const P = (t) => t.split(' ').map((q) => q.split(',').map(Number));
  fleck(
    c,
    P(
      '453.6,1040.0 464.0,1034.2 493.1,1016.8 534.8,983.3 547.3,975.5 557.5,975.4 564.6,982.4 569.1,1009.6 566.8,1019.8 556.4,1030.8 523.1,1053.2 491.8,1074.7 475.1,1091.6 468.9,1092.4 462.9,1087.0 452.7,1082.4',
    ),
    '#0b090d',
    1,
    0.6,
    0.18,
  );
  fleck(
    c,
    P(
      '465.0,1035.3 493.1,1016.8 534.8,984.3 547.2,976.5 557.5,977.0 563.5,984.5 567.0,1010.5 564.8,1019.7 550.3,1026.4 512.9,1048.7 492.1,1061.3 469.2,1075.9 464.2,1073.6',
    ),
    '#41383f',
    1,
    0.8,
    0.14,
  );
  fleck(
    c,
    P('465.1,1079.8 492.1,1062.3 523.3,1042.9 550.3,1025.4 565.9,1015.6 560.6,1025.8 533.5,1044.3 502.3,1064.8 475.2,1086.5 466.9,1088.2'),
    '#2f3036',
    0.95,
    2.4,
    0.2,
  );
  fleck(
    c,
    P('452.8,1079.3 464.1,1078.8 492.0,1066.5 523.1,1050.1 554.3,1030.7 523.0,1054.3 491.8,1075.8 475.0,1092.7 467.9,1092.4 462.9,1087.0'),
    '#06050a',
    0.95,
    1.6,
    0.2,
  );
  fleck(c, P('548.2,979.7 556.4,978.0 562.4,986.5 565.0,1009.4 560.7,1018.5 550.4,1021.2 545.8,998.2'), '#5c5050', 0.95, 1.6, 0.2);
  linie(c, P('558.4,981.1 562.3,993.7 563.4,1011.4'), '#8b7c74', 1, { a: 0.7, bl: 0.5, rund: 0.2 });
  fleck(c, P('455.6,1041.1 463.9,1037.3 463.1,1077.7 454.3,1078.4'), '#5b4a44', 0.95, 0.8, 0.1);
  linie(c, P('455.0,1042.1 453.4,1077.3'), '#100a0c', 1.2, { bl: 0.3 });
  for (const [x1, y1, x2, y2] of P(
    '475.8,1032.6,475.4,1074.1 482.0,1028.8,482.2,1069.2 488.8,1023.9,489.5,1063.2 495.6,1019.0,496.3,1057.3 501.9,1012.0,503.1,1051.4 508.1,1007.0,510.4,1046.5 514.4,1001.1,517.2,1040.6 521.2,996.2,524.5,1035.7 528.0,989.2,530.7,1030.8 534.2,987.4,538.0,1025.9 541.0,982.5,545.3,1020.0',
  )) {
    linie(
      c,
      [
        [x1 + 2.1, y1 + 1],
        [x2 + 2, y2],
      ],
      '#1a1218',
      2.2,
      { a: 0.85, bl: 0.5 },
    );
    linie(
      c,
      [
        [x1, y1],
        [x2, y2],
      ],
      '#c3b2ae',
      1.7,
      { a: 0.95, bl: 0.3 },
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
  // Hebel am Ruecksitz: dunkel graugruen, rechts blauviolett gespiegelt, feine graue Kante
  const P = (t) => t.split(' ').map((q) => q.split(',').map(Number)),
    g = c.createLinearGradient(4, 0, 70, 0);
  for (const [q, col] of [
    [0, '#33383a'],
    [0.45, '#3f4644'],
    [0.72, '#4a4e60'],
    [0.88, '#3a3c56'],
    [1, '#24243a'],
  ])
    g.addColorStop(q, col);
  const form = P('10,16 24,8 46,1.6 60,1 67,6 70,20 63,29 44,35 22,38 2,38');
  fleck(c, form, g, 1, 0.8, 0.12);
  fleck(c, P('6,30 30,28 56,25 66,22 60,30 40,36 6,39'), '#1e2024', 0.7, 3);
  fleck(c, P('26,12 44,7 58,8 55,16 38,18 24,19'), '#6a7078', 0.5, 4);
  linie(c, P('8,18 24,8 46,1.6 60,1 67,6 70,20 64,28'), '#a4a9ac', 1, { rund: 0.12, a: 0.7, bl: 0.3 });
  fleck(c, P('54,8 58,8 58,12 54,12'), '#cfd4dc', 0.9, 1);
};

// ---------- eigene Bahnen (am Original je Bild abgelesen, Bildpunkte 720x1280) ----------
// Handy: Bildschirmecken links oben, rechts oben, rechts unten, links unten
const HANDY = [
  [0, [39.8, 854.2], [126.5, 821.4], [147.5, 941.9], [34.7, 1002.6]],
  [1, [39.8, 855.4], [126.3, 822.5], [147.6, 944.6], [34.2, 1006.6]],
  [2, [35.5, 861.5], [123.5, 828.6], [144.6, 952.2], [28.8, 1015.7]],
  [4, [25.1, 878.8], [117.1, 843.9], [136.9, 978.2], [15.2, 1047.3]],
  [6, [13, 899.5], [109.3, 862], [127.6, 1009.7], [-0.1, 1084.8]],
  [7, [6.2, 910.7], [103.6, 872.1], [124.1, 1026.8], [-4.2, 1103.1]],
  [8, [-1.6, 922.3], [99, 882.2], [118.4, 1045.6], [-14, 1124]],
  [10, [-28.2, 943.1], [80.7, 896.8], [96.9, 1087.6], [-43.1, 1171.2]],
  [11, [-37.1, 955.2], [75.8, 905.9], [90.1, 1108.5], [-52.4, 1191.4]],
  [12, [-41.7, 967], [73.2, 916.7], [86.7, 1127.4], [-59.1, 1214.4]],
  [13, [-43.3, 978.8], [73.6, 928.2], [87.3, 1146.4], [-61.8, 1236.6]],
  [14, [-42, 991.2], [76.4, 939.3], [92.1, 1165.6], [-59.4, 1259.8]],
  [15, [-38.4, 1002.7], [81.8, 950], [100.1, 1185.6], [-54.1, 1283.6]],
  [16, [-31.9, 1014.3], [89.3, 960.2], [111.8, 1205.5], [-47.5, 1310.3]],
  [17, [-21.7, 1024.5], [99.6, 969.8], [126.9, 1225.8], [-35.6, 1335.9]],
  [18, [-6.5, 1034.8], [112.1, 979.6], [146.3, 1247.4], [-18.8, 1362.7]],
  [19, [8.5, 1044.3], [128, 989.5], [170.8, 1268.2], [-2.3, 1390.2]],
  [20, [28.4, 1055.9], [146.3, 1000.3], [200.6, 1293.9], [18.2, 1422.8]],
  [21, [51.4, 1067.8], [166.9, 1010.2], [237.2, 1324.4], [43.6, 1466.7]],
  [22, [77.8, 1082.5], [192.2, 1021.9], [276.4, 1347.5], [77.5, 1498.1]],
  [23, [99.4, 1105.5], [219.4, 1036.4], [319, 1389], [106.2, 1556.8]],
  [24, [127, 1136], [252, 1062], [360, 1425], [132, 1594]],
  [25, [208, 1179], [335, 1112], [452, 1475], [211, 1628]],
  [26, [353, 1249], [476, 1211], [590, 1590], [370, 1690]],
];
// Geldschein, haengt am Faden vom Innenspiegel und pendelt beim Bremsen nach vorn
const SCHEIN = [
  [0, [157.3, 212.6], [214.4, 193.5], [215, 227.8], [158, 244.7]],
  [1, [157.6, 212.4], [214.9, 193], [214.9, 227.6], [157.6, 245]],
  [5, [149, 203.4], [208.8, 182.9], [209.5, 219.2], [149.7, 237.2]],
  [7, [143.8, 198], [205.4, 177.1], [206.3, 214.1], [144.6, 232.9]],
  [8, [141.2, 194.2], [203.5, 172], [204.1, 210.2], [141.7, 229.7]],
  [10, [130.5, 167.4], [195.8, 141.5], [195.7, 183.3], [130.4, 204.2]],
  [11, [129, 163.4], [195.3, 134.7], [196.2, 176.9], [129.5, 201.9]],
  [12, [133, 165.1], [200, 131.1], [203, 172.4], [135, 204.4]],
  [13, [142.5, 171.4], [209.4, 124.7], [217.1, 165.9], [148.3, 210]],
  [14, [155.3, 178.1], [219.8, 116.6], [235.1, 155.1], [167.4, 213.6]],
  [15, [170.4, 181.6], [231.9, 107.8], [251.6, 144.3], [187.4, 213.8]],
  [16, [184.9, 184.1], [241.6, 99.9], [265.2, 133.2], [206.5, 212.1]],
  [17, [197.4, 182.7], [249.9, 94.7], [277.3, 123.4], [221.7, 209.8]],
  [18, [206.6, 181.3], [256.6, 91], [286.5, 116.1], [232.4, 208.4]],
  [19, [212.2, 180.7], [262.3, 89.2], [292.7, 114.3], [238.4, 207.4]],
  [20, [214.2, 180.8], [266, 90.2], [296.4, 115.6], [240.5, 207.2]],
  [21, [213.2, 181], [268.3, 92.8], [297, 120.5], [238.4, 208.6]],
  [22, [210.1, 177], [268.6, 91.1], [295.2, 121.5], [233.7, 207]],
  [23, [201.9, 152.6], [265.3, 65.8], [289.1, 97.4], [224.3, 183.6]],
  [24, [187.1, 124.4], [256.6, 36.6], [281.3, 70.2], [210.2, 157.2]],
  [25, [182.3, 102.6], [254.3, 9.6], [278.6, 43], [206.4, 134.8]],
  [26, [188.1, 101.6], [256.4, 5.6], [282.5, 38.4], [213, 133]],
  [27, [198.5, 117.2], [261.4, 17.3], [289.8, 49], [225.3, 147.1]],
  [28, [210.7, 135.6], [267, 34.2], [298.1, 62], [239.7, 162.3]],
  [29, [222.3, 151.6], [272.7, 49.9], [305.5, 74.1], [252.5, 175.7]],
  [30, [231.4, 164], [278.1, 62.2], [312.3, 83.2], [262.4, 186.1]],
  [31, [237.4, 172.1], [282.8, 71.8], [316.6, 91.9], [269.1, 193.7]],
  [32, [240.9, 178], [287, 79.8], [319.6, 99.8], [272.4, 199.9]],
  [33, [242.2, 187.4], [289, 91.8], [320.8, 113.2], [272.4, 209.9]],
  [34, [240.6, 213.4], [287.8, 123.5], [319.1, 145.1], [269.7, 237]],
  [35, [236, 259.2], [281.8, 174.5], [311.7, 198.4], [262.8, 281.6]],
  [36, [227.5, 321.6], [269.1, 245.9], [295.2, 270.2], [251.5, 343.2]],
  [37, [213.5, 395.3], [249.1, 333.8], [272.8, 350], [236.2, 410.5]],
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
  [0, [468, 818.7], [499.7, 790.1], [503.2, 843.6], [468.2, 872.3]],
  [3, [471, 828], [502.5, 800.1], [507.4, 853.5], [471.8, 883]],
  [6, [476.4, 842.1], [507.4, 813.8], [513.3, 870.2], [477.5, 899.9]],
  [7, [479, 849], [508, 821], [514, 877], [480, 906]],
  [8, [494.3, 865.7], [523, 854], [532.6, 906], [496.7, 937.7]],
  [9, [506, 876], [536, 864.3], [547.2, 922.3], [510, 956]],
  [10, [511.7, 878], [540.3, 870.3], [553.1, 932.3], [514.9, 956]],
  [12, [513.7, 889.7], [544.3, 879.7], [554.3, 934.1], [518.5, 968.1]],
  [15, [512, 909.3], [543, 899.3], [554.2, 959.3], [518, 991.3]],
  [18, [507, 926], [537, 916], [549, 976], [513.4, 1007.2]],
  [21, [503.7, 934], [536, 925], [547.2, 983.8], [507.7, 1018]],
  [24, [527.3, 938.7], [557.7, 928.7], [569.7, 977.9], [532.5, 1001.9]],
  [28, [522.7, 944.3], [554, 936], [564.4, 980], [529.5, 1002.3]],
  [31, [515.7, 956], [548.3, 948], [558.7, 988.4], [520.9, 1010.8]],
  [33, [512.7, 962.3], [544.7, 954.3], [555.9, 993.1], [516.7, 1011.5]],
  [34, [511.3, 969.3], [542, 961], [550.8, 1001], [514.9, 1021.3]],
  [35, [509, 985.3], [535, 979.7], [546.2, 1020.5], [511.8, 1038.5]],
  [36, [501, 1013.3], [525.7, 1010], [532.1, 1048], [499.4, 1065.3]],
  [37, [481, 1030], [504.7, 1025.6], [504.1, 1060.8], [478.4, 1072]],
];
const BANK = [
  [0, 29],
  [8, 25],
  [14, 14],
  [17, 9],
  [20, 2],
  [24, 1],
  [28, 0],
  [32, -2],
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
// Griff neben dem Sitz unten links: vier Ecken der Karte
const GRIFF = [
  [0, [20.7, 805.2], [74.8, 782.3], [81.9, 807.9], [25.7, 832.8]],
  [1, [20.3, 805.8], [74.5, 783], [83, 809.4], [26.6, 834.4]],
  [3, [13, 815.4], [68.4, 794], [77.9, 822.7], [20, 846.1]],
  [6, [-5.1, 838.9], [55.8, 814.8], [65.2, 844.6], [2, 871]],
  [8, [-21, 855.7], [46.3, 830.5], [54.9, 862.4], [-15, 890]],
  [10, [-47.9, 874.6], [28.6, 838.8], [36.2, 875.3], [-44.3, 914.1]],
  [11, [-59.4, 880.6], [23.9, 846.9], [31, 886.2], [-56.1, 923]],
  [12, [-66, 886], [21, 854.8], [27.6, 897.5], [-63, 931.8]],
  [13, [-68.2, 891], [19.3, 863.3], [25.3, 907.6], [-65.1, 938.1]],
  [14, [-71.8, 895.4], [16.7, 869.9], [25.9, 913.8], [-67.9, 943.8]],
  [15, [-72, 896.4], [16.3, 876.1], [24, 922.6], [-67.9, 945.6]],
  [16, [-69.6, 899.4], [14.4, 880.7], [23.6, 925], [-60.1, 946.1]],
  [17, [-63.6, 902], [9.8, 884], [27.3, 923.4], [-48.3, 946.2]],
  [18, [-62, 905.3], [6.4, 885.5], [28.5, 923.4], [-46.4, 947.6]],
  [19, [-64, 908.3], [6.9, 887.3], [26.2, 927.4], [-44, 949]],
  [20, [-63.9, 910.7], [7.4, 890.3], [24.9, 928.8], [-48.9, 951.6]],
  [32, [-61.6, 908.1], [6.6, 889], [25.5, 926.9], [-44.9, 948.4]],
  [33, [-64, 910.4], [10.6, 892.8], [25, 934.2], [-56.6, 950.4]],
  [34, [-53, 917], [18.5, 902.4], [24.6, 945.5], [-46.6, 959.2]],
  [35, [-50, 927.4], [25.6, 917.4], [30.6, 957.6], [-46.1, 970.9]],
  [36, [-22.9, 931.8], [34.3, 919.8], [44.5, 954.2], [-18.8, 968.2]],
  [37, [1.3, 932.3], [47, 918.2], [59.7, 944.7], [12.5, 960.5]],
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
  const R = new Raum(BAHN, look, NACH, undefined, ABGLEICH);
  const E = EB;
  R.lage('aussen', E.aussen, [60, -100, 820, 720], 1, aussen, { pinsel: 0.02 });
  R.lage('wolkenbank', E.aussen, [420, 320, 470, 90], 1.05, wolkenbank, { schub: (t) => [0, spur(BANK, t * 30)[0]] });
  R.lage('himmelende', E.aussen, [300, 60, 520, 460], 1.06, himmelende, { lebt: true, stell: 'aussen' });
  R.lage('baeume', E.aussen, [200, 400, 690, 90], 1.08, baeume, { schub: (t) => [spur(BAUM, t * 30)[0], 0] });
  R.lage('haeuser', E.aussen, [200, 470, 690, 160], 1.12, haeuser);
  R.lage('boden', E.boden3, [-300, 700, 1200, 820], 2, boden, { S: 1.5, pinsel: 0.022 });
  R.lage('bodenschatten', E.boden3, [50, 750, 720, 520], 2.1, bodenschatten, { S: 1.2, lebt: true, stell: 'boden' });
  R.lage('matte', E.boden3, [170, 880, 450, 100], 2.2, matte, { S: 2.4, stell: 'boden' });
  R.lage('tuer', E.tuer_oben, [120, 390, 600, 460], 3, tuer, { S: 2.4, pinsel: 0.045 });
  R.lage('tuerlicht', E.tuer_oben, [490, 670, 100, 140], 3.05, tuerlicht, { stell: 'tuer', schub: (t) => [lerp(2, 10, ss(0.36, 1.0, t)), 0] });
  R.lage('tuersaum', E.tuer_oben, [230, 500, 170, 70], 3.02, tuersaum, { S: 3, lebt: true, stell: 'tuer' });
  R.lage('tuerbogen', E.tuer_oben, [464, 716, 70, 34], 3.07, tuerbogen, { S: 3, stell: 'tuer' });
  R.lage('tuerluft', E.tuer_oben, [370, 575, 90, 30], 3.2, tuerluft, { S: 3, stell: 'tuer' });
  R.lage('tuerfuss', E.tuer_oben, [230, 750, 430, 110], 3.1, tuerfuss, { stell: 'tuer' });
  R.lage('fusswand', E.tuer_oben, [480, 806, 146, 104], 4.02, fusswand, { stell: 'tuer' });
  R.lage('tunnel', E.tunnel, [540, 730, 480, 680], 4, tunnel, { pinsel: 0.034 });
  R.lage('tunnelkasten', E.tunnel, [650, 1030, 280, 400], 4.005, tunnelkasten, { S: 1.6, lebt: true, stell: 'tunnel', netz: '' });
  R.lage('tunnelkante', E.tunnel, [650, 1030, 280, 400], 4.01, tunnelkante, { S: 1.6, lebt: true, stell: 'tunnel' });
  R.lage('tuerschwelle', E.tuer_oben, [560, 726, 134, 120], 4.05, tuerschwelle, { S: 2.4, stell: 'tuer' });
  R.lage('gaspedal', E.pedal1, [380, 780, 130, 120], 5, gaspedal, { S: 2.4 });
  R.karte('vorbei', 170, 44, 1.2, vorbei, { S: 2.4 });
  R.karte('bremsplatte', 40, 70, 5.5, bremsplatte, { S: 4 });
  R.lage('schlauch', E.schlauch, [500, 790, 320, 220], 5.4, schlauch, { S: 2.4, lebt: true });
  R.lage('schlauchrest', E.schlauch, [500, 950, 70, 60], 5.39, schlauchrest, { S: 2.4, stell: 'schlauch' });
  R.lage('bremse', E.pedal3, [444, 960, 140, 140], 5.6, bremse, { S: 2.6 });
  R.lage('saeule', E.saeule, [380, 520, 226, 210], 6, saeule, { S: 2.4, pinsel: 0.07 });
  R.lage('saeulenschatten', E.saeule, [380, 520, 130, 150], 6.1, saeulenschatten, { S: 2.4, lebt: true, stell: 'saeule' });
  R.lage('kasten', E.kasten, [566, 560, 116, 200], 6.2, kasten, { S: 2.4 });
  R.lage('ring', E.ring, [618, 624, 46, 48], 6.4, ring, { S: 3 });
  R.lage('instrumente', E.instr, [500, 390, 280, 220], 7, instrumente, { S: 3.4 });
  R.lage('zeiger', E.instr, [530, 430, 160, 100], 7.2, zeigerlage, { S: 3, lebt: true, stell: 'instrumente' });
  R.lage('rad', E.rad, [316, 428, 160, 234], 7.6, rad, { S: 2.4, pinsel: 0.06 });
  R.lage('dach', E.dach, [-300, -420, 780, 720], 10, dach, { pinsel: 0.028 });
  R.lage('rahmen', E.rahmen, [300, -420, 200, 730], 11, rahmen, { S: 3, pinsel: 0.055 });
  R.lage('rahmendunst', E.rahmen, [390, -420, 90, 720], 11.1, rahmendunst, { stell: 'rahmen' });
  R.lage('saeuleA', E.saeuleA, [-420, 220, 1060, 230], 6.9, saeuleA, { S: 1.8 });
  R.lage('saeulenfuss', E.saeuleA, [530, 350, 230, 190], 6.88, saeulenfuss, { stell: 'saeuleA' });
  R.lage('lampen', E.lampen, [160, -40, 250, 310], 13, lampen, { S: 2.4 });
  R.lage('halter', E.lampen, [255, 30, 145, 225], 13.1, halter, { S: 3, lebt: true, stell: 'lampen' });
  R.lage('blende', E.blende, [250, 110, 180, 170], 14, blende, { S: 3, pinsel: 0.03 });
  R.lage('spiegel', E.spiegel, [90, 130, 210, 165], 15, spiegel, { S: 2.4, pinsel: 0.03 });
  // Konsole rechts
  R.lage('tafel', E.tablet, [600, 40, 210, 370], 7.8, tafel, { pinsel: 0.02 });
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
  R.lage('lehne', E.wange, [-20, 330, 290, 430], 15.4, lehne, { stell: 'wange', pinsel: 0.02 });
  R.lage('lehnenschatten', E.wange, [-20, 330, 290, 430], 15.5, lehnenschatten, { S: 1, lebt: true, stell: 'wange' });
  R.lage('sitz', E.sitz, [50, 670, 380, 220], 15.7, sitz);
  R.lage('wange', E.wange, [-160, 320, 310, 500], 15.8, wange, { stell: 'wange', pinsel: 0.022 });
  R.lage('wangenlicht', E.wange, [-20, 370, 130, 190], 15.9, wangenlicht, { lebt: true, stell: 'wange' });
  R.lage('fond', E.wange, [-260, 340, 330, 600], 15.95, fond, { S: 1.4, lebt: true, stell: 'wange' });
  R.lage('kopf', E.wange, [-80, 240, 210, 150], 16, kopfstuetze, { stell: 'wange' });
  R.lage('hebel', E.sitz, [84, 740, 106, 110], 16.2, hebel, { S: 2.4, stell: 'sitz' });
  // vor der Figur
  R.lage('vordersitz', E.vorn0, [-200, 800, 530, 560], 18, vordersitz, { pinsel: 0.045 });
  R.karte('heckscheibe', 150, 490, 15.146, endheck, { S: 2, lebt: true });
  R.karte('endhaube', 120, 110, 7.3, endhaube, { S: 3 });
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
      [H[1][0] + 25 * g, H[1][1] + 14 * g],
      [H[2][0] + 28 * g, H[2][1] + 16 * g],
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
    feld('endhaube', 525, 480, 120, 110);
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
    for (const k of ['blendung', 'dachende', 'endfenster', 'endsaeule', 'endhaube']) R.deck(k, ende);
    R.deck('heckscheibe', sw);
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
    R.deck('clips', f > 32.6 && f < 35.5 ? 1 : 0);
    R.deck('saeuleC', f > 34.5 && f < 35.5 ? 1 : 0);
    R.deck('himmelende', f > 32.5 ? 1 : 0);
    R.deck('wolkenbank', f > 32.5 ? 0 : 1);
    R.deck('saeulenfuss', f > 32.5 && f < 36.5 ? 1 : 0);
    R.deck('fond', 1);
    R.deck('rahmendunst', f > 35.5 && f < 36.5 ? 1 : 0);
    R.deck('faden', f < 34.5 ? 1 : 0);
    R.stelle('griff', spur(GRIFF, f));
  };
  return R;
}
