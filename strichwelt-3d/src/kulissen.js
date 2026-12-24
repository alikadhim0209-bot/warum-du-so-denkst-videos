// Fertige Aussenwelt-Kulissen: "Landstrasse" (Szenen B, B2, D: Blick schraeg ueber die Mittelwand) und
// "Autobahn" (Szene C: Blick laengs der Fahrbahn mit Schilderbruecke). Fuer neue Szenen: bauen, dann je Bild
// stelle(cam, blick) aufrufen. Laengs = x, quer = z, alles in Metern.
import * as THREE from 'three';
import * as HI from './himmel.js';
import * as LA from './landschaft.js';
import * as ST from './strasse.js';
import * as UM from './umrisse.js';
import { linie, flaeche, farbe } from './mal.js';
import { rng } from './engine.js';

const { Blick, Kulisse, tafel, viereck, stoff } = HI;
const V3 = THREE.Vector3;
const ebeneVor = (p, gier, weit) => {
  const n = [Math.cos(gier), 0, Math.sin(gier)];
  return { n, d: n[0] * p[0] + n[2] * p[2] + weit };
};
// weiche waagerechte Dunstbank
const dunstband = (c, x0, x1, y0, y1, farbe, k = 1) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, farbe + '00');
  g.addColorStop(
    1,
    farbe +
      Math.round(255 * k)
        .toString(16)
        .padStart(2, '0'),
  );
  c.fillStyle = g;
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
};

// Wolken nah am Horizont haben weichere Kanten
const TIEF_TAG = {
  berg1: 1.2,
  berg: 1.2,
  huegel: 1.6,
  band: 3,
  reihe: 2.4,
  kuppel: 2,
  flach2: 3,
  fern: 3,
  links2: 1.6,
  streif: 1.4,
  flocke: 1.8,
  linse: 1.1,
};
const BAUCH = [
  [784, 349],
  [801, 347],
  [821, 343],
  [837, 343],
  [845, 347],
  [840, 356],
  [829, 363],
  [815, 368],
  [797, 372],
  [784, 372],
];
const FALTEN = [
  [
    [224, 275],
    [232, 280],
    [250, 283],
    [266, 280],
  ],
  [
    [582, 247],
    [576, 262],
    [574, 282],
    [572, 294],
  ],
  [
    [726, 268],
    [738, 272],
    [748, 280],
  ],
];

// ausgezogene Zipfel an den Wolkenenden und die dreizeilige Flocke: [Umriss, Farbe, Kantenbreite] in Tafelpunkten T1
const ZIPFEL = [
  ['1032.5,100.3 1058.3,100 1085.6,101.8 1110.1,104.5 1107.2,109 1066.9,105.4 1043.9,103.1', '#8fd0fb', 0.6],
  ['589.2,93.4 598.1,93.1 598.1,95.4 589.9,95.7', '#7fd4fd', 0.5],
  ['595.2,104.5 598.9,100.4 619.8,100.4 630.9,103.7 654.6,106.8 649,111.9 619.7,110.5 598.8,109.1', '#97b6f6', 0.7],
  ['976,262.6 990,261.6 1010,263.6 1000,265.8 980,265.4', '#c4dcfb', 0.6],
].map(([p, ...r]) => [p.split(' ').map((q) => q.split(',').map(Number)), ...r]);
// Fleckenkarten des Belags [x0,y0,x1,y1] und Helligkeitszuschlaege im Bezugsbild, je Szene (siehe ST.fleckenkarte)
const BELAG = {
  B: [
    { p: [0.0031, 1.2859, 0.1466], gier: -2.7669, neigung: -0.0505, roll: 0, f: 1245 },
    [-120, 740, 840, 1290],
    '4 7 -8 -3 2 -2 5 2 -9 -6 -5 -5 -2 -3 -2 -3',
    '2 9 -2 -6 3 7 2 3 6 -3 -2 -7 -4 -1 -4 -5',
    '0 -2 5 -8 -5 2 7 4 3 12 4 -3 -5 -8 -11 -5',
    '-4 -12 3 3 -5 -3 8 6 7 6 7 7 6 1 -9 -3',
    '-5 -11 -1 7 -1 0 2 6 7 8 6 8 8 6 1 0',
    '-5 -8 -5 3 8 -1 -4 -3 2 7 5 4 2 4 4 2',
    '-5 -12 -6 1 5 -2 -5 -7 -6 3 7 7 6 1 5 2',
    '-4 -12 -11 -4 0 0 -7 -13 -15 -10 -1 1 4 7 1 4',
    '-3 -6 -7 -6 -5 0 -5 -9 -9 -8 -3 -1 2 10 12 5',
    '-1 -5 -4 0 0 4 10 3 1 -1 -1 0 2 8 6 5',
    '-1 -3 -3 0 3 8 7 4 -2 -3 -5 -2 4 7 8 5',
  ],
  B2: [
    { p: [61.7307, 2.0849, 0.0866], gier: -2.85938, neigung: -0.16622, roll: 0, f: 3829.5 },
    [-120, 780, 840, 1290],
    '-4 -4 -3 0 1 -2 -2 -4 -5 -1 0 0 0 0 -1 -2',
    '-5 -6 -8 -7 -6 -5 -5 -6 -1 1 0 0 0 -1 -2 -2',
    '-7 -10 -15 -16 -13 -12 -9 -1 1 0 0 0 -2 -3 -3 -3',
    '-8 -12 -17 -22 -19 -12 -2 4 0 0 0 -2 -4 -3 -4 -3',
    '-7 -10 -16 -12 -13 -6 2 4 2 0 -2 -6 -4 -5 -3 -1',
    '-5 -6 -8 -3 -5 -4 0 0 1 -1 -8 -5 -6 -4 -2 1',
    '-2 -3 0 -2 0 -5 -2 0 0 -1 -5 -9 -4 -2 2 1',
    '-1 0 -4 -2 -3 1 -1 0 1 3 3 -1 0 2 1 1',
    '0 0 3 2 2 3 0 -2 1 5 6 6 3 1 1 1',
    '1 1 1 2 6 3 -1 -3 -2 2 5 4 1 1 1 1',
  ],
  D: [
    { p: [20.9082, 1.1645, -0.5927], gier: -2.83322, neigung: -0.06407, roll: 0, f: 1386 },
    [-120, 740, 840, 1290],
    '0 -2 -5 1 2 9 8 -7 -7 -1 -4 -3 -2 -2 -1 -1',
    '3 -2 -7 -1 2 3 3 2 -1 -3 -4 -2 -2 -1 -1 0',
    '1 -4 -14 -12 -3 5 6 -3 -1 0 1 2 2 0 0 0',
    '-1 -5 -15 -13 2 8 3 3 1 1 14 3 0 0 1 1',
    '1 -1 -9 -6 2 4 3 14 0 -3 -4 -4 -1 1 2 2',
    '7 2 -7 -8 -8 1 1 2 3 -3 1 -4 0 2 2 2',
    '-1 -9 -9 -6 -7 -1 3 0 -1 3 2 6 5 5 2 2',
    '-2 -1 -8 -15 -11 -4 5 7 3 0 3 4 4 6 3 2',
    '-4 -5 -7 -5 -5 1 7 11 9 6 7 4 4 7 2 0',
    '0 -3 -6 -6 -8 -7 -2 4 2 4 6 9 1 1 -1 -4',
    '-1 0 -6 -8 -12 -12 -10 -4 -1 1 5 7 6 -7 -4 -4',
  ],
};

// ---------- Landstrasse ----------
export const T1 = new Blick({ p: [15.8246, 1.4532, -1.7803], gier: -2.7669, neigung: -0.0506, f: 1950, mitte: [840, 630] });
// Blick mit langer Brennweite quer ueber die Bahn (B2)
const TB2 = new Blick({ p: [61.76, 2.083, 0.08], gier: -2.8595, neigung: -0.1661, f: 3832 });
const T2 = new Blick({ p: [15.8246, 1.4532, -1.7803], gier: -2.35, neigung: -0.1, f: 1600, mitte: [1120, 840] });

export function landstrasse() {
  const fern = new Kulisse(),
    nah = new Kulisse(),
    E1 = ebeneVor([21.515, 0, -0.544], -2.78, 165),
    E2 = ebeneVor([21.515, 0, -0.544], -2.35, 165);
  HI.himmel(fern, HI.VERLAUF.tag);
  // Wolken: weiche Dunstbank am Horizont, davor die einzelnen Wolken
  const w1 = tafel(fern, {
    blick: T1,
    box: [-240, 10, 1900, 500],
    ebene: E1,
    ordnung: -90,
    male(c) {
      HI.dunst(c, UM.DUNST_TAG, { von: 252, voll: 272, rechts: [1800, 1690], aus: 60 });
      for (const n in UM.WOLKEN) HI.wolke(c, UM.WOLKEN[n], TIEF_TAG[n] ? { weich: TIEF_TAG[n] } : {});
      // blauer Bauch im hinteren Wolkenzug, gleich rechts der grossen Fichte
      flaeche(c, farbe(BAUCH, '#abcbf0'), { rund: 0.5, weich: 2.2 });
      // Falten in den beiden Bergen
      for (const p of FALTEN) linie(c, p, '#aebfda', 1.5, { a: 0.55, bl: 0.6 });
      for (const [p, f, weich] of ZIPFEL) flaeche(c, farbe(p, f), { rund: 0.4, weich });
      HI.pinselrand(c, { weit: (y) => 1.7 + 2.3 * Math.min(1, Math.max(0, (215 - y) / 30)) });
    },
  });
  const w2 = tafel(fern, {
    blick: T2,
    box: [1040, 180, 2560, 640],
    ebene: E2,
    ordnung: -91,
    q: 0.8,
    male(c) {
      HI.dunst(c, UM.DUNST_WEIT, { von: 440, voll: 470, links: [1045, 1140] });
      for (const n in UM.WOLKEN_WEIT) HI.wolke(c, UM.WOLKEN_WEIT[n], { weich: n === 'schleier' ? 3 : 1.2 });
      HI.pinselrand(c, { weit: 2.4, seed: 6 });
    },
  });
  // Baumguertel mit Haeusern
  const weit = tafel(fern, {
    blick: T2,
    box: [1040, 200, 2640, 860],
    ebene: E2,
    ordnung: -82,
    q: 0.85,
    male(c) {
      LA.baeume(c, 'weit', { blatt: 0 });
      LA.baeume(c, 'weit', { dx: 830, blatt: 0, nur: (x) => x > 1690 && x < 1800 });
      LA.laubwerk(c, { seed: 21, wo: (x, y) => y < 700 });
      LA.wiese(c, 1040, 2640, 700, 760, { halme: 500, dunkel: 120 });
    },
  });
  // Gegenfahrbahn mit Randlinie und gelber Wiesensaum, wie sie im Reissschwenk ueber der Mittelwand stehen
  const vorfeld = tafel(fern, { blick: T2, box: [450, 676, 2660, 890], ebene: E2, ordnung: -45.5, q: 1, male: vorfeldMalen });
  // brauner Holzmast dicht hinter der Strasse, nur im Reissschwenk zu sehen; er wandert schneller als das Bild dahinter
  const holzmast = tafel(fern, { blick: T2, box: [1690, 236, 1810, 730], ebene: E2, ordnung: -52, q: 2, male: holzmastMalen });
  const hain = tafel(fern, {
    blick: T1,
    box: [-260, 270, 2040, 640],
    ebene: E1,
    ordnung: -80,
    male: hainMalen,
  });
  // winzige Kolonne weit hinten neben der Mittelwand
  tafel(fern, {
    blick: T1,
    box: [80, 515, 260, 545],
    ebene: E1,
    ordnung: -40,
    q: 2,
    male(c) {
      for (const [x, b, h, f] of [
        [100, 5, 4, '#a9b8c6'],
        [109, 6, 5, '#9aabbb'],
        [120, 9, 7, '#8b9db0'],
        [131, 8, 7, '#94a5b6'],
        [145, 10, 8, '#8193a8'],
      ]) {
        c.fillStyle = f;
        c.beginPath();
        c.roundRect(x, 537 - h, b, h, 1.6);
        c.fill();
        c.fillStyle = 'rgba(214,226,236,.8)';
        c.fillRect(x + 1, 537 - h * 0.5, b - 2, 1);
      }
    },
  });
  // Masten hinter der Wand (Bild je Mast, der vorderste mit Trafo)
  const masten = [
    [-45.8, -36.4, 0.919],
    [-61.3, -28.5, 0.71],
    [-135.2, -39.4, 1],
    [-179, -39.4, 1],
    [-223.6, -39.4, 1],
    [-270.7, -39.4, 1],
  ]; // Ort x, z und Groesse
  const reihe = new THREE.Group();
  fern.g.add(reihe);
  masten.forEach(([x, z, s], i) => {
    const quer = new V3(-(z - T1.p.z), 0, x - T1.p.x).normalize().multiplyScalar(1.4 * s),
      h = 1.05 + ((i ? 10.6 : 11.05) - 1.05) * s;
    const map = HI.leinwand(150, 640, (c, b, k) => {
      LA.mast(c, b, k, { trafo: !i, farbe: i > 2 ? '#6d8898' : i > 1 ? '#3f5a6c' : i ? '#24394e' : '#14263c' });
      if (i) c.clearRect(0, k * 0.91, b, k); // Fuss steht hinter der Wand
    });
    const m = fern.dazu(
      viereck([x - quer.x, 0.4, z - quer.z], [x + quer.x, 0.4, z + quer.z], [x + quer.x, 0.4 + h, z + quer.z], [x - quer.x, 0.4 + h, z - quer.z]),
      stoff({ map, auge: fern.auge, deckung: i > 2 ? 0.7 : 1 }),
      -53 - i * 0.1,
    );
    reihe.add(m);
  });
  const draht = stoff({ farbe: 0x7f86a0, deckung: 0.36, auge: fern.auge });
  // im Dunst ist nur ein kurzes Stueck der Leitungen vor dem Hauptmast zu erkennen
  for (const [o, von, bis, tief] of [
    [1, 0.68, 0.855, 0.02],
    [1, 0.69, 0.86, 0.22],
    [1, 0.865, 0.905, 1.42],
  ]) {
    const p = (j) => {
      const [x, z, g] = masten[j];
      return new V3(x + 0.3 * o * g, 0.4 - tief + 0.94 * (1.05 + ((j ? 10.6 : 11.05) - 1.05) * g), z + 0.85 * o * g);
    };
    const l = new THREE.Line(LA.leitung(p(1), p(0), 0.75, { von, bis }), draht);
    l.renderOrder = -52.5;
    l.frustumCulled = false;
    l.userData.kind = 'noink';
    reihe.add(l);
  }
  // rechts vom Hauptmast blitzen von zwei Leitungen nur einzelne Stuecke vor dem Himmel auf: Hoehe am nahen Ende und Abschnitte
  const drahtHimmel = stoff({ farbe: 0x2c6aa8, deckung: 0.24, auge: fern.auge });
  for (const [hoch, ...stuecke] of [
    [11, 0.21, 0.24, 0.26, 0.3, 0.325, 0.355, 0.38, 0.4, 0.465, 0.5],
    [10.88, 0.465, 0.495, 0.23, 0.245],
    [9.1, 0.21, 0.25, 0.28, 0.295, 0.345, 0.37, 0.405, 0.42, 0.45, 0.475],
  ])
    for (let i = 0; i < stuecke.length; i += 2) {
      const [x, z, g] = masten[0],
        nah = new V3(-9.4, hoch, -38.55),
        mast = new V3(x + 0.3 * g, hoch > 10 ? 0.4 + 0.94 * (1.05 + 10 * g) : 8.7, z + 0.85 * g),
        l = new THREE.Line(LA.leitung(nah, mast, 0.9, { von: stuecke[i], bis: stuecke[i + 1], n: 4 }), drahtHimmel);
      l.renderOrder = -52.5;
      l.frustumCulled = false;
      l.userData.kind = 'noink';
      reihe.add(l);
    }
  // Wiese: Boeschung bis zur Wand, dahinter offenes Feld bis zu den Baeumen
  const feld = (p) => p;
  const wiese = ST.wiesenflaeche(
    fern,
    feld([
      [60, 0, -19.6],
      [-640, 0, -19.6],
      [-640, 0.42, -32.2],
      [-49.6, 0.42, -32.2],
      [-51.5, 0.42, -36],
      [-27, 0.62, -100],
      [7, 0.65, -190],
      [140, 0.7, -250],
      [200, 0.4, -40],
    ]),
    { ordnung: -56, kante: -20.1, aus: { n: [-0.935, -0.355], von: 60, bis: 74 } },
  );
  const boden = (x, z) => 0.42 * Math.min(1, Math.max(0, (-19.6 - z) / 12));
  // feine Halme und Blueten fuer den flachen Blick entlang der Strasse
  const gras = [
    ST.halme(fern, ST.streu(900, 5, [-46, 60], [-20.8, -31.5], [0.05, 0.16], boden, [0.03, 0.09]), { farbe: 0xa9d873, ordnung: -55, deckung: 0.6 }),
    ST.halme(fern, ST.streu(500, 6, [-46, 60], [-20.8, -31.5], [0.05, 0.14], boden, [0.03, 0.07]), { farbe: 0xdcefab, ordnung: -54.9, deckung: 0.6 }),
    ST.halme(fern, ST.bueschel(34, 7, [-46, 60], [-21, -30], [0.25, 0.8], boden), { farbe: 0x7fae52, ordnung: -54.8, deckung: 0.8 }),
    ST.halme(fern, ST.bueschel(14, 8, [-46, 60], [-21, -30], [0.2, 0.6], boden), { farbe: 0xb4cc6e, ordnung: -54.7, deckung: 0.7 }),
    ST.halme(fern, ST.streu(260, 9, [-46, 60], [-20.8, -31.5], [0.04, 0.09], boden, [0.03, 0.06]), { farbe: 0x5c7d45, ordnung: -54.6, deckung: 0.6 }),
  ];
  // gemalter Rain fuer den nahen Blick quer zur Strasse (B2)
  const rain = tafel(fern, { blick: TB2, box: [-60, 20, 800, 170], ebene: { n: [0, 0, 1], d: -21 }, ordnung: -45, q: 3, male: rainMalen });
  // Laermschutzwand
  const schall = ST.laermwand(fern, { x1: -458, ordnung: -50 });
  // Gegenfahrbahn mit Standstreifen
  const gegen = ST.fahrbahn(fern, {
    z: [-20.2, -6.4],
    ordnung: -46,
    dunst: [60, 330, 0.8],
    linien: [
      { z: [-18.62, -18.42], farbe: 0xffffff, deckung: 1 },
      { z: [-11.5, -11.38], periode: 12.4, start: 26.41, lang: 3.04 },
      { z: [-15.05, -14.93], periode: 12.4, start: 15.15, lang: 2.9 },
      { z: [-7.35, -7.2], farbe: 0xe8d98a, deckung: 0.5 },
    ],
  });
  // weisse Leitpfosten
  const pf = [];
  for (let x = 5.7 + 45.5 * 2; x > -420; x -= 45.5) pf.push([x, 0, -21.6, 0.13, 1.0]);
  const pfosten = ST.halme(fern, pf, { farbe: 0xf0f4f6, ordnung: -44, deckung: 1, spitz: 1 });
  // eigene Seite
  const eigen = ST.fahrbahn(nah, {
    z: [-6.47, 40],
    ordnung: -36,
    korn: { ab: 972, mass: 0.0127 },
    dunst: [60, 700, 0.75],
    ton: 0xc3ced8,
    mulde: { z: [-6.47, -5.6], farbe: 0x9a97a0, k: 0.45 },
    linien: [
      { z: [-1.995, -1.85], periode: 10.98, start: 11.6, lang: 2.9 },
      { z: [-5.56, -5.4], farbe: 0xf6ee92 },
      { z: [5.0, 5.2], farbe: 0xf2f5f8 },
      { z: [6.3, 7.4], farbe: 0xb9c4cc },
      { z: [7.4, 40], farbe: 0xdfe8ec },
    ],
  });
  const wand = ST.leitwand(nah, { ordnung: -38 });
  ST.ruettelstreifen(nah, { x: [-60, 60], z: [-6.25, -5.8], teilung: 0.22, deckung: 0.42, ordnung: -35, weit: [30, 14] });
  // kurzer weisser Querstrich vor dem blauen Wagen (nur D)
  const quer = nah.dazu(
    viereck([12.38, 0, -3.56], [12.38, 0, -4.7], [12.58, 0, -4.7], [12.6, 0, -3.62]),
    stoff({ farbe: 0xf4f4f4, deckung: 0.95, auge: nah.auge }),
    -33,
  );
  const staub = ST.staubschleier(nah, { ordnung: -20 }),
    decke = ST.staubdecke(nah, { ordnung: -33.5 });
  // Fugen und Reifenspuren, je Szene sichtbar
  const spuren = { B: [], B2: [], D: [] };
  const s = (n, p, o = {}) => spuren[n].push(ST.spur(nah, p, { ordnung: -34, ...o }));
  // [x, z] entlang der Spur
  s(
    'B',
    [
      [-14, -0.1],
      [-10, -0.32],
      [-6.69, -0.535],
      [-5.42, -0.607],
      [-4.29, -0.614],
      [-3.57, -0.622],
      [-3.01, -0.626],
      [-2.64, -0.634],
      [-2.28, -0.634],
      [-1.9, -0.636],
    ],
    { breite: 0.027, deckung: 0.42, farbe: 0x45424f, aus: 0.08 },
  );
  s(
    'B',
    [
      [-14, -2.45],
      [-8.5, -2.72],
      [-6.6, -2.82],
      [-5, -2.93],
      [-3.8, -3.0],
      [-2, -3.1],
    ],
    { breite: 0.024, deckung: 0.45 },
  );
  // breite blasse Reifenbahnen
  for (const [z, breite, deckung] of [
    [-3.95, 0.26, 0.2],
    [-4.75, 0.12, 0.2],
    [-2.55, 0.14, 0.12],
  ])
    s(
      'B',
      [
        [-22, z + 0.35],
        [-9, z + 0.05],
        [-5, z],
        [-1, z - 0.05],
      ],
      { breite, deckung, aus: 0.25 },
    );
  s(
    'B',
    [
      [-15, -2.28],
      [-11.7, -2.3],
      [-10.5, -2.34],
      [-8.6, -2.42],
    ],
    { breite: 0.16, deckung: 0.3 },
  );
  s(
    'B',
    [
      [-14, -1.28],
      [-10.19, -1.36],
      [-7, -1.62],
      [-4.29, -1.785],
      [-3.66, -1.785],
      [-3.35, -1.79],
      [-3.02, -1.81],
      [-2.67, -1.825],
      [-1.8, -1.84],
    ],
    { breite: 0.042, deckung: 0.24, farbe: 0x45424f, aus: 0.3 },
  );
  s(
    'B2',
    [
      [48.5, -2.4],
      [49.9, -2.47],
      [50.8, -2.55],
      [51.7, -2.62],
      [53, -2.63],
    ],
    { breite: 0.05, deckung: 0.5 },
  );
  s(
    'B2',
    [
      [52.4, -1.44],
      [53.52, -1.457],
      [53.96, -1.48],
      [54.5, -1.471],
      [55, -1.458],
      [55.69, -1.453],
      [56.3, -1.45],
    ],
    { breite: 0.055, deckung: 0.24, farbe: 0x45424f },
  );
  s(
    'D',
    [
      [14.6, -0.73],
      [15.9, -0.721],
      [17.03, -0.712],
      [17.65, -0.707],
      [18.18, -0.703],
      [18.55, -0.699],
      [19.3, -0.695],
    ],
    { breite: 0.025, deckung: 0.42, farbe: 0x45424f, aus: 0.25 },
  );
  s(
    'D',
    [
      [13.8, -1.45],
      [14.9, -1.72],
      [16.0, -1.745],
      [17.2, -1.748],
      [17.8, -1.77],
      [18.19, -1.772],
      [18.54, -1.79],
      [18.83, -1.8],
      [19.5, -1.82],
    ],
    { breite: 0.055, deckung: 0.36, farbe: 0x45424f, aus: 0.35 },
  );
  s(
    'D',
    [
      [13.6, -2.97],
      [14.4, -2.98],
      [15, -2.97],
      [16.4, -2.95],
    ],
    { breite: 0.025, deckung: 0.54 },
  );
  s(
    'D',
    [
      [-6.6, -2.9],
      [-5.6, -3.5],
      [-4.9, -4.4],
    ],
    { breite: 0.12, deckung: 0.22 },
  );
  // breiter, kaum sichtbarer Schmutzstreifen links vorn
  s(
    'D',
    [
      [11.6, -0.6],
      [13.4, -0.62],
      [15.5, -0.6],
      [17.4, -0.5],
      [19.4, -0.45],
    ],
    { breite: 0.85, deckung: 0.21, aus: 0.3 },
  );
  // kleine dunkle Schmutzstellen nahe der linken Bildkante: Ort x, z und Laenge
  for (const [n, x, z, l] of [
    ['B', -4.38, -0.25, 0.3],
    ['B', -3.49, -0.25, 0.22],
    ['B', -2.87, -0.19, 0.14],
    ['B', -2.68, -0.07, 0.14],
    ['D', 15.85, -0.29, 0.3],
    ['D', 16.63, -0.33, 0.2],
    ['D', 17.04, -0.4, 0.14],
  ])
    s(
      n,
      [
        [x - l * 0.3, z - 0.05],
        [x, z],
        [x + l * 0.3, z + 0.05],
      ],
      { breite: l * 0.35, deckung: 0.4, aus: 0.45 },
    );
  spuren.D.push(
    nah.dazu(viereck([18.65, 0, -1.87], [18.74, 0, -1.87], [18.74, 0, -1.965], [18.65, 0, -1.98]), stoff({ farbe: 0xdcd8e0, auge: nah.auge }), -33),
  );
  // Splitter und Bruchstuecke der Stossstange (Aufprall in B, danach B2)
  const splitter = ST.splitterfilm(nah, UM.SPLITTER_FILM, { ordnung: 0.3 });
  return {
    fern,
    nah,
    tafeln: { w1, w2, weit, hain, holzmast, vorfeld },
    eigen,
    gegen,
    wand,
    spuren,
    belag: Object.fromEntries(Object.entries(BELAG).map(([n, [p, box, ...z]]) => [n, ST.fleckenkarte(new Blick(p), box, z)])),
    schall,
    splitter,
    wiese,
    gras,
    masten: reihe,
    pfosten,
    rain,
    staub,
    decke,
    quer,
  };
}

// Hauptansicht des Waldrands (Tafel-Pixel T1)
// Rain in B2: Kraeuter, Grasbueschel und Leitpfosten an abgemessenen Stellen [x, Fuss y, Hoehe, Breite, Art, Ton]
function rainMalen(c) {
  const gelb = { hell: '#e2ec8e', mittel: '#8fb35a' },
    blass = { hell: '#c3d893', mittel: '#93b06a', dunkel: '#6d8850' };
  // Standstreifen bis an die Graskante (die Kante liegt hier weiter hinten als am uebrigen Strassenrand)
  const grau = c.createLinearGradient(0, 0, 720, 0);
  [
    [0, '#aeb6c1'],
    [0.22, '#b6bac5'],
    [0.55, '#babac6'],
    [0.85, '#b4b2bf'],
    [1, '#adabb8'],
  ].forEach(([q, f]) => grau.addColorStop(q, f));
  c.fillStyle = grau;
  const kante = '-60,63.5 30,72 90,77.4 150,83.6 205,89.2 260,95.4 330,101.2 400,107.6 480,114.8 540,119.9 600,126.2 700,134.8 800,143'
      .split(' ')
      .map((q) => q.split(',').map(Number)),
    fuss = [
      [-60, 35],
      [12, 38],
      [350, 53],
      [700, 72],
      [800, 78],
    ],
    auf = (l, x) => {
      let i = 0;
      while (i < l.length - 2 && x > l[i + 1][0]) i++;
      const [a, b] = [l[i], l[i + 1]];
      return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
    };
  c.beginPath();
  [...kante, [800, 163], [640, 146.5], [360, 116.8], [0, 78], [-60, 71.5]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y));
  c.fill();
  // Halme: stehende helle und dunkle Striche, unten am Standstreifen und oben am Wandfuss mit unruhigem Rand
  const R = rng(77);
  c.lineCap = 'round';
  for (let i = 0; i < 1500; i++) {
    const x = -60 + 860 * R(),
      o = auf(fuss, x),
      u = auf(kante, x),
      art = i % 10,
      l = (art < 1 ? 5 : 4 + 9 * R()) * (0.75 + x / 1600),
      y = art < 1 ? o + 1.5 : art < 3 ? u + 0.6 : o + l * 0.7 + (u - o - l * 0.7) * R();
    c.strokeStyle =
      R() < 0.5 ? `rgba(206,230,166,${0.08 + 0.2 * R()})` : `rgba(${104 + 40 * R()},${146 + 26 * R()},${88 + 24 * R()},${0.05 + 0.16 * R()})`;
    c.lineWidth = 0.7 + 2.6 * R() * R();
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (R() - 0.5) * 1.6, y - (art < 3 ? l * 0.6 : l));
    c.stroke();
  }
  [
    [38, 73, 13, 14, 'busch', gelb],
    [52, 53, 5, 5, 'niedrig'],
    [22, 70, 3, 4, 'niedrig', blass],
    [55, 73, 10, 3, 'gras', blass],
    [100, 79, 12, 6, 'busch', gelb],
    [112, 80, 22, 3, 'stiel'],
    [121, 81, 3, 6, 'niedrig'],
    [144, 83, 32, 5, 'stiel', blass],
    [150, 83, 5, 8, 'niedrig', blass],
    [173, 87, 12, 8, 'busch', blass],
    [178, 86, 30, 5, 'stiel'],
    [188, 64, 8, 3, 'niedrig'],
    [191, 87, 10, 2, 'gras', blass],
    [211, 57, 23, 10, 'stiel', { hell: '#b5bfa4', mittel: '#8d9c80' }],
    [212, 56, 10, 10, 'busch'],
    [217, 83, 25, 6, 'stiel'],
    [225, 67, 4, 4, 'niedrig'],
    [250, 92, 8, 4, 'niedrig'],
    [275, 95, 16, 14, 'busch', gelb],
    [308, 98, 22, 6, 'stiel', blass],
    [420, 109, 20, 13, 'gras'],
    [436, 110, 6, 5, 'gras'],
    [450, 110, 17, 6, 'gras', gelb],
    [466, 112, 4, 5, 'gras', blass],
    [486, 113, 7, 6, 'gras', gelb],
    [501, 116, 7, 9, 'niedrig'],
    [531, 119, 5, 3, 'niedrig'],
    [583, 87, 20, 12, 'busch', blass],
    [580, 122, 22, 7, 'stiel', gelb],
    [587, 122, 10, 12, 'busch', gelb],
    [609, 122, 9, 9, 'busch', gelb],
    [622, 126, 42, 6, 'stiel'],
    [627, 127, 15, 11, 'busch', gelb],
    [642, 128, 40, 6, 'stiel'],
    [645, 128, 7, 7, 'busch', gelb],
    [654, 128, 6, 4, 'busch', gelb],
    [653, 100, 20, 4, 'stiel'],
    [668, 131, 11, 6, 'gras'],
    [676, 101, 22, 6, 'stiel'],
    [677, 101, 9, 3, 'gras', { mittel: '#33462c' }],
    [700, 133, 6, 6, 'niedrig'],
    [-22, 66, 14, 12, 'busch', gelb],
    [745, 136, 20, 10, 'gras'],
  ].forEach(([x, y, h, b, art, ton], i) => LA.kraut(c, x, y, h * 1.12, b * 1.15, art, { seed: i + 11, ...ton }));
  // Tupfen am Wandfuss und davor schwebende Samenstaende
  for (const [x, y, r = 1] of [
    [25, 47],
    [33, 43],
    [45, 45],
    [52, 47],
    [98, 45, 1.6],
    [110, 43],
    [131, 42, 1.6],
    [139, 43],
    [138, 50],
    [165, 47],
    [175, 48],
    [187, 47],
    [256, 51, 1.4],
    [258, 56],
    [271, 50, 1.4],
    [284, 55],
    [296, 55, 1.5],
    [303, 50],
    [310, 54],
    [369, 60, 2],
    [392, 59],
    [397, 62, 1.5],
    [366, 80, 1.2],
    [447, 64, 1.4],
    [474, 64, 1.2],
    [497, 63, 1.8],
    [426, 74],
    [470, 75],
    [622, 55, 0.9],
    [640, 60, 0.9],
    [618, 63, 0.9],
    [641, 69],
    [643, 83],
    [625, 69],
    [587, 84, 1.3],
    [572, 88],
    [577, 86],
    [576, 93],
    [589, 72],
    [631, 75],
    [698, 74, 1.2],
  ]) {
    c.fillStyle = x % 3 ? 'rgba(74,92,58,.8)' : 'rgba(118,138,84,.85)';
    c.beginPath();
    c.ellipse(x, y, r * 0.8, r, (x % 5) / 4, 0, 7);
    c.fill();
    if (r > 1.3) c.fillRect(x - 0.3, y - r * 3.2, 0.6, r * 3);
  }
  c.fillStyle = 'rgba(96,108,88,.7)';
  c.fillRect(242.4, 40, 1.1, 10);
  for (const [x, y0, y1, b] of [
    [81, 43, 77, 2.6],
    [681, 75, 133, 4.4],
  ]) {
    c.fillStyle = '#6f8fa6';
    c.fillRect(x - b / 2, y0, b, y1 - y0);
    c.fillStyle = '#fbfdfd';
    c.fillRect(x - b / 2, y0, b * 0.55, y1 - y0);
    c.fillStyle = '#dbe9e4';
    c.fillRect(x - b / 2, y0 + (y1 - y0) * 0.12, b, (y1 - y0) * 0.1);
  }
}

// Lockerer Hain im Dunst links vom grossen Baum

// Streifen hinter der Mittelwand im Reissschwenk (Tafelpunkte T2): gelbe Halme, Asphalt, weisse Randlinie
function vorfeldMalen(c) {
  const rand = (dy) => [
    [440, 720 + dy],
    [600, 728 + dy],
    [750, 736 + dy],
    [890, 742 + dy],
    [1100, 750.5 + dy],
    [1300, 759.5 + dy],
    [1500, 769 + dy],
    [1700, 782 + dy],
    [1900, 795 + dy],
    [2050, 803 + dy],
    [2310, 820 + dy],
    [2670, 845 + dy],
  ];
  const g = c.createLinearGradient(0, 684, 0, 722);
  g.addColorStop(0, 'rgba(236,236,178,.75)');
  g.addColorStop(0.5, 'rgba(222,232,140,.7)');
  g.addColorStop(1, 'rgba(190,226,128,0)');
  c.fillStyle = g;
  c.fillRect(450, 684, 2210, 38);
  const R = rng(17);
  for (let i = 0; i < 760; i++) {
    const x = 450 + R() * 2210,
      y = 694 + 24 * R() ** 1.4,
      h = 4 + 8 * R();
    c.strokeStyle = ['rgba(246,242,196,.7)', 'rgba(205,206,96,.6)', 'rgba(150,140,70,.55)', 'rgba(228,232,150,.7)'][(R() * 4) | 0];
    c.lineWidth = 1 + R() * 1.4;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (R() - 0.5) * 3, y - h);
    c.stroke();
  }
  // dunkle Stauden, in kleinen Gruppen
  for (let i = 0; i < 36; i++) {
    const x = 450 + R() * 2210,
      y = 698 + 18 * R();
    for (let j = 0; j < 1 + 3 * R(); j++) {
      c.fillStyle = `rgba(${84 + 40 * R()},${82 + 26 * R()},${44 + 16 * R()},${0.25 + 0.3 * R()})`;
      c.fillRect(x + (R() - 0.5) * 8, y - 6 * R(), 1.2 + R() * 1.4, 3 + 7 * R());
    }
  }
  c.save();
  c.beginPath();
  rand(0).forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p));
  c.lineTo(2670, 900);
  c.lineTo(440, 900);
  c.closePath();
  const a = c.createLinearGradient(0, 745, 0, 850);
  a.addColorStop(0, '#a3a1ab');
  a.addColorStop(1, '#918f9b');
  c.fillStyle = a;
  c.fill();
  c.restore();
  linie(c, rand(0.5), '#8f9a86', 1.6, { a: 0.6, bl: 0.6 });
  linie(
    c,
    [
      [440, 725],
      [600, 734.5],
      [750, 743.5],
      [890, 750.5],
      [1100, 760.5],
      [1300, 772.5],
      [1500, 784],
      [1700, 796],
      [1900, 811],
      [2050, 825],
      [2310, 848],
      [2670, 880],
    ],
    '#f1f2f4',
    2.8,
    { bl: 0.5 },
  );
}
// Holzmast: rotbrauner Stamm mit dunkler rechter Kante, kurzer schraeger Quertraeger
function holzmastMalen(c) {
  const seite = (l0, l1, farbe, a = 1) => {
    c.globalAlpha = a;
    c.fillStyle = farbe;
    c.beginPath();
    c.moveTo(1745 + l0 * 0.7, 249);
    c.lineTo(1745 + l1 * 0.7, 249);
    c.lineTo(1757 + l1, 714);
    c.lineTo(1757 + l0, 714);
    c.fill();
  };
  c.save();
  c.filter = 'blur(1px)';
  seite(6, 11, '#8fd0fa', 0.55); // heller Saum rechts
  c.filter = 'blur(0.6px)';
  linie(
    c,
    [
      [1721, 276],
      [1770, 297],
    ],
    '#0f2350',
    5.5,
  );
  const g = c.createLinearGradient(0, 249, 0, 714);
  g.addColorStop(0, '#a35a58');
  g.addColorStop(0.3, '#8a5148');
  g.addColorStop(0.75, '#7d5638');
  g.addColorStop(1, '#6d4a34');
  seite(-6.5, 6.5, g);
  seite(-6.5, -3, '#a98a78', 0.45);
  seite(3, 6.8, '#2c1c1c', 0.85);
  c.restore();
}
function hainMalen(c) {
  // im Dunst beiderseits des Fluchtpunkts (Umrisse im Bild bei 9,9 s abgemessen)
  c.save();
  c.globalAlpha = 0.8;
  c.translate(-32, 488);
  c.scale(1.576, 1.5);
  c.translate(0, -379);
  [
    ['#c0d1dc', '#c8d8e2', '#b6c9d5', '98,408 98,392 102,387 110,385 117,386 121,392 124,408'],
    ['#b6c9d5', '#c2d3de', '#a9bfcb', '114,408 117,390 121,382 128,379 134,380 139,378 147,377 154,379 158,386 162,392 176,391 176,408'],
    ['#c0d1dc', '#c8d8e2', '#b6c9d5', '8,408 9,388 18,387 24,389 33,387 38,391 37,404 32,408'],
    ['#aabdcb', '#b8cad5', '#9cb1c0', '-60,408 -58,384 -40,376 -20,380 -4,377 6,376 14,377 19,381 21,386 14,388 11,392 11,408'],
  ].forEach(([f, hell, dunkel, p], i) =>
    LA.krone(
      c,
      p.split(' ').map((q) => q.split(',').map(Number)),
      f,
      { hell, dunkel, seed: i + 3, korn: 2.2 },
    ),
  );
  c.restore();
  // dunkles Unterholz hinter der Wandkante und ein dunstiges Gehoelz rechts neben dem Wandende (gemessen an Bild 304)
  const paare = (s) => s.split(' ').map((q) => q.split(',').map(Number)),
    toene = (s) => s.split(' ').map((q) => q.split(',').map((v, i) => (i < 2 ? +v : '#' + v)));
  const unterholz = (oben, links) =>
    flaeche(
      c,
      {
        p: paare(`${oben} 953,452 948,482 ${links}`),
        f: toene(
          '722,468,9ac2bf 750,464,54707a 778,461,547b86 800,458,99d3bc 835,455,82bc94 862,452,5c887c 890,450,618384 918,448,507179 942,446,748aa2',
        ),
      },
      { weich: 1.5 },
    );
  unterholz('700,456 750,450 800,444 860,438 945,433', '700,502');
  flaeche(
    c,
    {
      p: paare('930,482 940,476 955,472 970,476 984,467 1000,466 1013,474 1022,486 1040,494 1052,506 1052,550 930,550'),
      f: toene('950,478,aed4c9 975,486,94c9b2 1000,484,87bbaa 948,508,91b4b0 975,518,9cb6cb 1010,522,a0b8ca 1045,525,a4bccc'),
    },
    { weich: 1.6 },
  );
  // Buesche, Fichten und Laubbaeume samt Staemmen als abgemessene Farbflaechen
  LA.baeume(c, 'hain', {
    blatt: 0,
    nur: (x, y, rgb, p) => {
      // ohne den Klecks am dritten Mast und ohne die hohe Zypresse, die unten eigens gemalt wird
      if (x > 566 && x < 586 && y > 408 && y < 418) return false;
      if (p.every((q) => q[0] < 560 && q[1] < 312)) return false; // Himmelsreste zwischen den Wolken
      return !p.every((q) => q[0] > 757 && q[0] < 797 && q[1] > 285 && q[1] < 429);
    },
  });
  // lockere Kronen links hinter der Wand (gemessen an Bild 280)
  LA.krone(c, paare('263,511 269,491 281,480 290,477 296,460 311,455 326,461 332,476 344,482 357,491 361,508'), '#90b5ba', {
    hell: '#aacfcb',
    dunkel: '#7299a4',
    seed: 12,
    korn: 3,
  });
  LA.zypresse(c, 774, 296, 446, 19, 24, { seed: 5 });
  unterholz('792,466 806,461 835,455 862,453 890,449 918,448 945,443', '790,496');
  // Fuss der Baeume ueber der Wandkante (in Bild 40 noch vom Wagen verdeckt, an Bild 97 gemessen)
  const zahlen = (z, n) => Array.from({ length: z.length / n }, (_, i) => z.slice(i * n, i * n + n));
  [
    [
      [320, 478, 345, 474, 372, 478, 400, 482, 440, 476, 470, 478, 500, 482, 552, 478, 556, 520, 320, 520],
      [
        [332, 478, '#95b4bd'],
        [367, 478, '#9ec5c3'],
        [381, 483, '#90b5be'],
        [396, 477, '#aad6c2'],
        [412, 480, '#a2cdb6'],
        [430, 478, '#8ab2ad'],
        [447, 470, '#789e9f'],
        [457, 478, '#7ea0a6'],
        [488, 467, '#a0d0be'],
        [540, 480, '#a6bfc0'],
        [330, 505, '#9cbabd'],
        [380, 504, '#b0c6c6'],
        [460, 505, '#a8bcc4'],
      ].flat(),
      2.5,
    ],
    [
      [552, 473, 590, 467, 640, 463, 700, 466, 700, 510, 552, 510],
      [570, 474, '#cbe5e0', 595, 476, '#b4d0be', 640, 474, '#8fb1af', 690, 474, '#8eaeae'],
      3,
    ],
    [
      [386, 475, 396, 466, 404, 469, 416, 464, 424, 476, 422, 492, 414, 505, 392, 505, 389, 489],
      [396, 472, '#a0ceb0', 412, 476, '#aedabe', 400, 490, '#a8d4ba', 415, 495, '#a2ccb4'],
      3,
    ],
  ].forEach(([p, f, weich]) => flaeche(c, { p: zahlen(p, 2), f: zahlen(f, 3) }, { weich }));
  [
    [403, 440, 402.4, 502],
    [391, 482, 386, 481, 382, 487],
    [396, 488, 392, 487, 389, 492],
    [412, 484, 417, 483, 421, 489],
    [417, 490, 421, 489, 425, 494],
    [409, 474, 414, 474, 419, 470],
    [395, 476, 390, 476, 385, 471],
  ].forEach((p, i) => linie(c, zahlen(p, 2), '#7ba79f', i ? 1.2 : 1.7, { a: 0.6, bl: 1 }));
  LA.laubwerk(c, { seed: 14, wo: (x, y) => y < 455 });
  // Stammgabel links neben der grossen Fichte: dunkle Aeste mit hellem Saum
  for (const [p, b] of [
    ['656,448 665,461 676,469 691,477', 2.2],
    ['661,459 671,470 684,478', 1.5],
    ['668,452 680,466 697,477', 1.2],
    ['747,447 737,458 723,468 706,478', 2.6],
    ['741,459 727,472 716,478', 1.6],
    ['724,449 716,460 704,473', 1.2],
  ]) {
    const z = p.split(' ').map((q) => q.split(',').map(Number));
    linie(
      c,
      z.map(([x, y]) => [x + 2.2, y + 0.6]),
      '#cfe6e4',
      b * 0.8,
      { a: 0.7, bl: 0.6 },
    );
    linie(c, z, '#41656a', b, { a: 0.85, bl: 0.5 });
  }
  LA.fichte(c, 1127.5, 334, 370, 8, { seed: 33, licht: '#6f97a4', dunkel: '#2f5660', stufe: 6.4, luft: true });
  const H = (x0, y0, x1, y1, fx = [], fy = y0 + 7) => LA.haus(c, x0, y0 + 1.5, x1, y1 + 3, { fenster: fx.map((x) => [x, fy + 2]), dach: 2 });
  H(1048, 525, 1080, 538, [1056, 1070], 531);
  H(1104, 530, 1140, 539);
  H(1155, 524, 1176, 538, [1164], 531);
  H(1175, 508, 1192, 538, [1180, 1187], 515);
  H(1258, 523, 1312, 538, [1286, 1293, 1303], 531);
  H(1343, 523, 1378, 538, [1352, 1360, 1367], 531);
  H(1400, 523, 1458, 540, [1423, 1435, 1446], 531);
  H(1470, 525, 1495, 540, [1482], 532);
  H(1493, 503, 1543, 540, [1503, 1518, 1533], 510);
  c.fillStyle = '#6f7d80';
  for (const x of [1503, 1518, 1533]) c.fillRect(x - 1.7, 526, 3.4, 6);
  H(1610, 526, 1632, 541, [1620], 533);
  H(1640, 522, 1686, 540, [1650, 1660, 1672], 531);
  H(1742, 524, 1796, 541, [1756, 1768, 1782], 532);
  // Staemme und Astgabeln, die bis vor die Haeuser reichen (gemessen an Bild 52)
  for (const [f, liste] of [
    [
      '#3d5f6a',
      [
        '1099,412 1100.6,540 2',
        '1186.8,470 1188.7,543 3',
        '1214,466 1214.5,543 1.8',
        '1233.2,486 1233.7,543 2',
        '1257.6,472 1259,543 3.2',
        '1278.2,450 1279,524 2.2',
        '1334,478 1335,543 2.2',
        '1370.5,464 1370,543 2.4',
        '1402,388 1402,543 3',
        '1465.6,480 1466.5,533 1.6',
        '1258.5,483 1293,467 1.8',
        '1370.5,491 1396,449 1.4',
        '1401,442 1381,398 1.6',
        '1402,430 1416.5,402 1.4',
        '1154,430 1177.5,468 1.8',
        '1094,402 1097,444 1.2',
        '1109,402 1102,453 1.2',
        '1278.6,472 1265.5,444 1.2',
        '1216,477 1208.4,456 1.2',
      ],
    ],
    ['#cfe2e4', ['1010.7,421 1009.8,543 2', '1486,461 1486.7,543 1.8', '1058,472 1056.6,533 2', '1010,452 1001,428 1.2', '1486,484 1493,466 1']],
  ])
    for (const q of liste) {
      const [a, b, w] = q.split(' ');
      linie(
        c,
        [a, b].map((v) => v.split(',').map(Number)),
        f,
        +w,
        { a: 0.8, bl: 0.5 },
      );
    }
  LA.wiese(c, 934, 1840, 539.6, 586, { halme: 930, dunkel: 155 });
}

// ---------- Autobahn laengs ----------
const PC = [0, 1.3723, -3.9583];
export const TC = new Blick({ p: PC, gier: 0.0588, neigung: -0.4006, f: 1451.2, mitte: [920, 940] });

export function autobahn() {
  const k = new Kulisse(),
    E = ebeneVor(PC, 0.0588, 220);
  HI.himmel(k, HI.VERLAUF.dunst);
  tafel(k, {
    blick: TC,
    box: [-40, -60, 1880, 230],
    ebene: E,
    ordnung: -90,
    q: 0.9,
    male(c) {
      HI.dunst(c, UM.DUNST_MITTAG, { von: -60, voll: -60 });
      for (const n in UM.WOLKEN_MITTAG) HI.wolke(c, UM.WOLKEN_MITTAG[n], { weich: /dom|tief|mulde|oben|ecke/.test(n) ? 3.5 : 1.8 });
    },
  });
  tafel(k, {
    blick: TC,
    box: [-40, 0, 1880, 440],
    ebene: E,
    ordnung: -80,
    male: waldMalen,
  });
  // Wiesen links und rechts
  ST.wiesenflaeche(
    k,
    [
      [-5, 0, -19.4],
      [420, 0, -19.4],
      [420, 0, -24],
      [70, 0.2, -46],
      [-5, 0.2, -46],
    ],
    { ordnung: -60, kante: -19.5, hell: 0xc8e6a2, satt: 0xbce094, gelb: 0xcfe6b4, weit: [40, 130], dunst: [50, 260, 0.8] },
  );
  ST.wiesenflaeche(
    k,
    [
      [-5, 0, 8.6],
      [-5, 0.3, 40],
      [60, 0.3, 40],
      [420, 0, 12],
      [420, 0, 8.6],
    ],
    { ordnung: -60, kante: 8.0, hell: 0xb9dc8e, satt: 0x9ccb76, gelb: 0xcbe09c, weit: [30, 90], dunst: [50, 260, 0.8] },
  );
  const links = (x, z) => 0.2 * Math.min(1, (-19.4 - z) / 26),
    rechts = (x, z) => 0.3 * Math.min(1, (z - 8.6) / 30);
  const q = [0, 0, 1];
  ST.halme(k, ST.streu(260, 15, [18, 110], [-20.4, -40], [0.12, 0.35], links, [0.05, 0.12]), {
    farbe: 0xdcecb0,
    ordnung: -58,
    deckung: 0.6,
    quer: q,
  });
  ST.halme(k, ST.streu(260, 16, [18, 110], [-20.4, -44], [0.15, 0.45], links, [0.04, 0.1]), {
    farbe: 0x93bd63,
    ordnung: -57.9,
    deckung: 0.55,
    quer: q,
  });
  ST.halme(k, ST.streu(520, 17, [14, 110], [9.2, 38], [0.12, 0.55], rechts, [0.05, 0.12]), { farbe: 0xe6efb4, ordnung: -58, deckung: 0.55, quer: q });
  ST.halme(k, ST.streu(420, 18, [14, 110], [9.2, 38], [0.12, 0.45], rechts, [0.04, 0.1]), { farbe: 0x8ab75a, ordnung: -57.9, deckung: 0.6, quer: q });
  ST.halme(k, ST.streu(420, 19, [14, 90], [8.9, 34], [0.12, 0.5], rechts, [0.05, 0.12]), { farbe: 0x4e7342, ordnung: -57.8, deckung: 0.6, quer: q });
  // Gegenfahrbahn und eigene Fahrbahn
  const dunst = [40, 240, 0.85];
  const bahnen = [];
  bahnen[0] = ST.fahrbahn(k, {
    z: [-19.6, -6.4],
    x: [0.5, 700],
    ordnung: -50,
    dunst,
    linien: [
      { z: [-19.6, -18.98], farbe: 0xe2ebe6, deckung: 1 },
      { z: [-11.76, -11.44], farbe: 0xffffff, periode: 8.05, start: 17, lang: 1.95, deckung: 1 },
      { z: [-15.28, -14.92], farbe: 0xffffff, periode: 8.6, start: 32.6, lang: 2.25, deckung: 1 },
      { z: [-7.3, -7.15], farbe: 0xf0e69a, deckung: 0.4 },
    ],
  });
  bahnen[1] = ST.fahrbahn(k, {
    z: [-6.47, 8.8],
    x: [0.5, 700],
    ordnung: -36,
    dunst,
    linien: [
      { z: [-5.49, -5.35], farbe: 0xfff23a, deckung: 1 },
      { z: [-2.08, -1.86], farbe: 0xffffff, periode: 11.4, start: 8.62, lang: 5, deckung: 1 },
      { z: [1.45, 1.64], farbe: 0xffffff, periode: 11.4, start: 8.62, lang: 1.75, deckung: 1 },
      { z: [5.02, 5.23], farbe: 0xffffff, deckung: 1 },
    ],
  });
  bahnen.forEach((b) => b.userData.aufhellung.set(7, 7, 8));
  // weit hinten verblasst die gelbe Linie fast zu Weiss
  ST.bodenschleier(k, { x: [7, 300], z: [-5.51, -5.33], linie: [7, -6, 0], farbe: 0xf6f1d2, deckung: 1, ein: [7, 24], ordnung: -35.9 });
  ST.bodenschleier(k, { x: [3.5, 14], z: [-3.2, 8], linie: [4.8, -1.44, 0.66], ordnung: -33.8 });
  ST.ruettelstreifen(k, { x: [3, 34], ordnung: -35, teilung: 0.17 });
  ST.leitwand(k, { x: [0.5, 700], ordnung: -34, dunst });
  // dunkle Halme hinter der Leitplanke
  ST.halme(
    k,
    ST.streu(170, 27, [10, 70], [8.5, 9.6], [0.1, 0.5], () => 0, [0.03, 0.09]),
    { farbe: 0x3c5a40, ordnung: -33, deckung: 0.7, quer: q },
  );
  ST.halme(
    k,
    ST.streu(120, 28, [10, 60], [8.5, 9.4], [0.2, 0.75], () => 0, [0.03, 0.12]),
    { farbe: 0xe3f0a0, ordnung: -32.9, deckung: 0.7, quer: q },
  );
  ST.leitplanke(k, { x: [10.25, 420], ordnung: -32 });
  ST.schilderbruecke(k, {
    x: 89.65,
    ordnung: -44,
    schilder: [
      { z: [-6.31, -1.19], y: [5.15, 8.36], tex: ST.schild('nummer', ['58', 'EAST', 'Coldenridge']) },
      { z: [-0.76, 6.1], y: [5.27, 9.41 - 0.86], tex: ST.schild('ziel', ['Ambervale', 'Quietbrook', '1 MILE']) },
    ],
    kasten: { z: [-0.76, 6.1], y: [9.41 - 0.86, 9.41], tex: ST.ausfahrt('36') },
  });
  const verkehr = ST.fernverkehr(k, UM.VERKEHR_AUTOBAHN, { ordnung: -30 });
  return { k, verkehr };
}
// Bildmitte: Baeume, die nach unten im Dunst verschwinden (Bildpunkte bei 6,9 s)
function mitteMalen(c) {
  c.save();
  c.translate(200, -340);
  c.scale(2, 2);
  const krone = (seed, p, farbe, hell, dunkel, weich = 0.8) => {
    // erst scharf auf ein Beiblatt, dann im Ganzen weich uebertragen
    const blatt = document.createElement('canvas');
    [blatt.width, blatt.height] = [c.canvas.width, c.canvas.height];
    const b = blatt.getContext('2d');
    b.setTransform(c.getTransform());
    LA.krone(
      b,
      p.split(' ').map((e) => e.split(',').map(Number)),
      farbe,
      { seed, hell, dunkel, korn: 1.6, dichte: 0.8 },
    );
    c.save();
    c.resetTransform();
    c.filter = `blur(${weich * 1.8}px)`;
    c.drawImage(blatt, 0, 0);
    c.restore();
  };
  // Dunst, der von unten her dichter wird
  const dunst = (x0, x1, y0, y1, ton = '207,223,232', a = 0.9) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, `rgba(${ton},0)`);
    g.addColorStop(0.6, `rgba(${ton},${a * 0.75})`);
    g.addColorStop(1, `rgba(${ton},${a})`);
    c.fillStyle = g;
    c.filter = 'blur(3px)';
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.filter = 'none';
  };
  const stamm = (farbe, liste) => liste.forEach(([x, y0, y1, b]) => LA.stamm(c, x, y0, y1, b, farbe, { neige: 0 }));
  // links: hohe Baeume im Dunst mit hellen Staemmen
  krone(31, '188,336 190,306 200,300 214,301 224,304 234,309 238,316 240,336', '#9dbfc0', '#aacbc8', '#89b0b2', 0.7);
  dunst(186, 246, 314, 338, '190,206,220', 0.95);
  stamm('rgba(120,152,166,.7)', [
    [237.6, 307, 322, 0.7],
    [231, 310, 334, 0.7],
    [212, 306, 334, 0.8],
    [205.6, 306, 334, 0.7],
  ]);
  stamm('rgba(246,249,253,.95)', [
    [214.4, 323, 337, 1.3],
    [217.6, 321, 337, 1.5],
    [220.8, 323, 337, 0.9],
    [224, 322, 337, 1.4],
    [228.6, 323, 336, 1.2],
    [233, 325, 335, 0.7],
    [202, 318, 337, 1],
    [208.4, 320, 337, 1.4],
  ]);
  krone(32, '264,336 268,326 276,321 284,325 294,330 300,336', '#b3cad2', '#bfd4da', '#a5bfc9', 1.2);
  krone(33, '239,328 239,317 246,313 254,311 262,313 269,312 270,318 266,321 272,326 262,329', '#97b3bc', '#a6c0c8', '#87a5b0', 0.7);
  stamm('rgba(134,164,176,.8)', [
    [254.6, 306.5, 314, 0.8],
    [276.2, 315.5, 324, 0.7],
  ]);
  dunst(232, 312, 318, 337, '206,222,232', 0.95);
  // rechts: ansteigende Kronenreihe
  krone(34, '327,336 332,325 338,318 345,312 352,309 360,310 366,312 373,308 380,307 388,310 392,336', '#a6c2ca', '#b5cdd4', '#94b2bd', 0.8);
  dunst(318, 400, 316, 337, '199,214,227', 0.95);
  stamm('rgba(222,232,238,.75)', [
    [352, 322, 334, 0.8],
    [358, 322, 334, 0.7],
    [366, 321, 334, 0.8],
    [374, 320, 334, 0.9],
    [379, 321, 334, 0.7],
  ]);
  // Baumgruppe rechts hinter der Schilderbruecke
  krone(35, '409,338 409,302 414,290 424,284 438,284 447,286 450,338', '#88adb8', '#9cc3cb', '#6f94a6', 0.8);
  c.filter = 'blur(3px)';
  for (const [x, y, b, h, f] of [
    [412, 306, 5, 30, '#7f9fb2'],
    [421, 308, 7, 30, '#9cc6d2'],
    [429, 306, 5, 32, '#83a5b5'],
    [434, 304, 9, 34, '#7391a6'],
    [441, 310, 4, 28, '#86a9b8'],
  ]) {
    c.fillStyle = f;
    c.fillRect(x, y, b, h);
  }
  c.filter = 'none';
  // grosser Schirmbaum: grauer Rand unter dem Schild, gruene Krone hinter dem Traeger
  krone(36, '375,297 384,293 398,294 410,300 406,307 396,304 390,307 382,305 377,301', '#8fa9b8', '#a3bac6', '#7f9aab', 0.5);
  krone(
    37,
    '403,300 402,282 405,270 412,267 420,268 426,272 438,275 447,282 447,298 440,303 430,300 420,305 410,303',
    '#7bb1a5',
    '#8fc2ac',
    '#6a9f9b',
    0.5,
  );
  krone(38, '405,272 411,268 416,267 423,270 427,273 414,273', '#62828f', '#74949e', '#547480', 0.3);
  krone(39, '404,302 414,300 426,303 436,300 446,304 440,308 430,306 420,310 410,308', '#76a3a8', '#88b5b4', '#668f9c', 0.6);
  // kleiner Baum davor
  krone(40, '387,319 389,313 395,311 401,312 404,317 401,321 395,319 390,322', '#8fb0b8', '#a2c1c5', '#7d9eaa', 0.5);
  stamm('rgba(112,144,160,.85)', [[396.4, 318, 335, 0.9]]);
  c.strokeStyle = '#5f7f94';
  c.lineWidth = 1.1;
  c.beginPath();
  c.moveTo(399, 303);
  c.quadraticCurveTo(405, 305, 408.4, 312);
  c.moveTo(416, 305);
  c.quadraticCurveTo(411, 308, 409.6, 314);
  c.stroke();
  stamm('#587489', [[408.8, 309, 338, 1.9]]);
  stamm('rgba(196,212,222,.8)', [
    [411.4, 312, 337, 0.8],
    [418.5, 316, 337, 0.6],
  ]);
  c.fillStyle = 'rgba(116,146,158,.45)';
  c.fillRect(353, 332.4, 60, 3);
  c.restore();
}
function waldMalen(c) {
  const R = rng(12);
  // Grund, damit zwischen den Kronen nirgends Himmel im Waldinneren steht
  const g = c.createLinearGradient(0, 230, 0, 345);
  g.addColorStop(0, 'rgba(122,160,156,0)');
  g.addColorStop(0.5, '#7599a0');
  g.addColorStop(1, '#97b6b6');
  c.fillStyle = g;
  c.fillRect(-40, 230, 440, 118);
  c.fillRect(1130, 230, 760, 118);
  LA.fichte(c, 266, 46, 140, 13, { seed: 41, licht: '#6d9399', dunkel: '#33525f', stufe: 9 });
  LA.fichte(c, 1551, 104, 150, 9, { seed: 42, licht: '#7ba0a6', dunkel: '#3f6068', stufe: 8, luft: true });
  mitteMalen(c);
  LA.baeume(c, 'cLinks', { seed: 22, nur: (x, y, rgb, p) => p.every((e) => e[0] < 676) && Math.min(...rgb) < 200 });
  LA.baeume(c, 'cLinks', { seed: 25, dx: -160, nur: (x) => x < 190 });
  LA.baeume(c, 'cRechts', { seed: 23, nur: (x, y, rgb, p) => p.some((e) => e[0] > 1096) });
  LA.wiese(c, -40, 640, 336, 372, { halme: 120, dunkel: 40, oben: '#cfe2a8' });
  LA.wiese(c, 1000, 1880, 334, 372, { halme: 320, dunkel: 700, oben: '#b9d29c' });
  LA.laubwerk(c, { seed: 31, rand: 1.5, korn: 2, dichte: 0.8, spiel: 0.24, deckung: 0.62, weich: 1.3, zweige: 2, wo: (x, y) => y < 338 });
  // Fichte ganz rechts bis zum Bildrand
  c.fillStyle = '#2a4157';
  for (let y = 40; y < 362; y += 9) {
    const b = (30 + (y - 40) * 0.36) * (y > 340 ? 1 - (y - 340) / 60 : 1);
    c.beginPath();
    c.moveTo(1800, y - 12);
    c.quadraticCurveTo(1800 + b * 0.5, y + 2, 1800 + b, y + 10 + R() * 5);
    c.quadraticCurveTo(1800 + b * 0.4, y + 14, 1780, y + 12);
    c.fill();
  }
  // Dunstbaeume, Staemme und Unterholz: Stellen im Bild bei 6,9 s abgemessen (halber Tafelmassstab)
  c.save();
  c.translate(200, -340);
  c.scale(2, 2);
  const S = (farbe, breite, liste) => {
    for (const [x, y0, y1 = 338, b = breite] of liste) LA.stamm(c, x, y0, y1, b, farbe, { neige: ((x * 7) % 5) * 0.4 - 0.8 });
  };
  // links: dunkle und helle Staemme im Wechsel
  S('rgba(58,88,98,.85)', 1, [
    [-74, 300],
    [-62, 304],
    [-55, 296],
    [-41, 300],
    [-33, 305],
    [-20, 298, 339, 1.4],
    [-9, 304],
    [3, 300],
    [11, 308],
    [17.5, 306],
    [31, 308],
    [59, 303],
    [70, 309],
    [75, 311],
    [83, 309],
    [87, 312],
    [94, 308],
    [110, 314],
    [116, 316],
    [121, 312],
    [138, 290, 338, 0.9],
    [147, 316],
    [156, 314],
  ]);
  S('rgba(216,224,232,.8)', 0.8, [
    [-66, 312],
    [-58, 318, 338, 1.3],
    [-52, 312],
    [-29, 316],
    [-14, 314],
    [13.5, 316],
    [19.5, 314],
    [28, 318],
    [33.5, 312],
    [72.5, 312, 338, 1.1],
    [79, 313],
    [81, 316],
    [85, 312],
    [90, 311, 338, 1],
    [92, 315],
    [113, 318],
    [119, 317],
    [132, 318],
    [136, 316],
    [141, 318],
    [145, 317],
    [151, 319],
    [166, 318],
    [172, 316],
  ]);
  // rechts
  S('rgba(52,78,92,.8)', 1.3, [
    [470, 306],
    [486, 300],
    [505, 304],
    [520, 300],
    [541, 302],
    [556, 306],
    [585, 308],
    [598, 304],
    [605, 308],
    [622, 306],
    [640, 300, 338, 1.8],
    [647, 308],
    [656, 304],
    [664, 306, 338, 1.8],
    [682, 302],
    [703, 296, 339, 4],
    [722, 300],
    [738, 304],
    [752, 300],
  ]);
  S('rgba(214,226,232,.8)', 1, [
    [478, 314],
    [512, 316],
    [530, 312],
    [566, 314],
    [613, 317, 338, 1.4],
    [629, 314, 339, 1.6],
    [633, 318],
    [636, 316],
    [651, 320],
    [690, 316],
    [715, 318],
  ]);
  S('rgba(150,205,192,.85)', 2.4, [
    [675, 310],
    [548, 312],
    [590, 316],
  ]);
  // zwei Strommasten vor dem linken Waldrand, die Kronen verdecken sie halb
  for (const [x, y0, y1, b, arme, a] of [
    [
      37.5,
      251,
      342,
      1.5,
      [
        [258.6, 6.6],
        [265.6, 5.4],
      ],
      0.85,
    ],
    [99, 270, 338, 1.2, [[275.4, 6]], 0.7],
  ]) {
    c.globalAlpha = a;
    LA.stamm(c, x, y0, y1, b, '#35565c', { neige: 0 });
    c.strokeStyle = '#35565c';
    for (const [y, l] of arme) {
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(x - l, y + 0.5);
      c.lineTo(x + l, y - 0.5);
      for (const u of [-0.9, -0.45, 0.45, 0.9]) {
        c.moveTo(x + u * l, y);
        c.lineTo(x + u * l, y - 1.6);
      }
      c.stroke();
    }
  }
  c.globalAlpha = 1;
  // Unterholz rechts: unruhiger Saum aus hellen und dunklen Halmen
  const halm = (x, y, h, farbe, a, b) => {
    c.strokeStyle = farbe;
    c.globalAlpha = a;
    c.lineWidth = b;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (R() - 0.5) * h, y - h);
    c.stroke();
  };
  for (let i = 0; i < 1500; i++) {
    const n = R(),
      flach = R() < 0.35;
    halm(
      440 + R() * 400,
      343.2 - 7.5 * n,
      flach ? 0.6 : 1 + 4 * R() * R(),
      R() < 0.55 ? ['#4a7058', '#62886a', '#39584c', '#7a9a6e'][i % 4] : ['#a9c487', '#cfdc9c', '#dbe27e', '#eef3cc'][i % 4],
      0.45 + 0.45 * R(),
      flach ? 1.6 : 0.5 + 0.8 * R(),
    );
  }
  // Unterholz links: dunkelgruene Hecke mit hellen Tupfen, weiter hinten nur noch ein duenner dunkler Strich
  for (let i = 0; i < 520; i++) {
    const x = -125 + R() * 242,
      dicht = 0.5 + 0.5 * Math.sin(x * 0.21) * Math.sin(x * 0.083 + 1);
    if (R() > 0.35 + 0.65 * dicht) continue;
    halm(
      x,
      339.6 - 2.6 * R(),
      1.2 + 3.2 * R(),
      ['#2c5546', '#3d6d57', '#548a6c', '#24483f', '#dcebc6', '#c4deaa'][i % 6],
      0.6 + 0.35 * R(),
      0.8 + 0.8 * R(),
    );
  }
  for (let i = 0; i < 420; i++) {
    const v = R(),
      x = 120 + v * 82;
    halm(x, 338.6 - 4.2 * v + 0.5 * R(), 0.6 + 1.1 * R(), ['#2f5549', '#41695a', '#365f50', '#dfe9d0'][i % 4], 0.7, 0.9);
  }
  c.globalAlpha = 1;
  c.restore();
}
