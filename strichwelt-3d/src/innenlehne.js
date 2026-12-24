// Dales Auto (Szene A): Lehne des Fahrersitzes mit Kopfstuetze, Seitenwange, Sonnenfleck; dahinter das Stueck Seitenfenster.
import { lerp, ss } from './engine.js';
import { fleck, linie, narben } from './mal.js';
import { T2 as T } from './innenflaechen.js';
import { P, teil, drin } from './innenoben.js';

export const hinten = (c) => {
  // Himmel und Wolke zwischen Kopfstuetze und Kopf
  drin(
    c,
    P('58,272 168,270 176,404 126,389 60,372'),
    () => {
      c.fillStyle = '#4a9ef0';
      c.fillRect(40, 260, 150, 150);
      fleck(c, P('50,268 180,266 180,280 50,282'), '#3f8fe6', 0.8, 4);
      fleck(c, P('96,318 112,312 122,318 134,308 180,300 180,410 90,410 100,350'), '#c3cdec', 0.95, 2.4);
      fleck(c, P('100,362 130,352 180,350 180,410 80,410'), '#dfe6fa', 0.9, 4);
      fleck(c, P('112,322 122,320 126,344 116,346'), '#e6e4f2', 0.8, 2);
      fleck(c, P('116,300 126,292 130,306 120,314'), '#7ec0f8', 0.6, 2);
    },
    0.02,
  );
  // dunkler Fond hinter dem Sitz
  fleck(c, P('-300,330 0,330 60,700 84,790 104,850 110,940 100,1130 -300,1130'), '#05050f', 1, 0, 0);
  fleck(c, P('-120,560 -30,556 -16,568 -8,600 -6,630 -40,640 -120,636'), '#16275e', 1, 3, 0.2);
  fleck(c, P('-120,562 -34,560 -22,572 -16,596 -120,600'), '#2a4590', 0.8, 5, 0.2);
  fleck(c, P('-120,640 -40,646 6,632 14,660 -20,674 -120,680'), '#040308', 1, 1.4, 0.1);
  fleck(c, P('-120,676 -10,676 20,690 24,704 -60,700 -120,710'), '#111a3c', 0.9, 5, 0.2);
  fleck(c, P('-120,830 -20,832 42,860 10,884 -20,890 -120,900'), '#0a0d28', 0.9, 6, 0.05);
};
export const kopfstuetze = (c) => {
  teil(c, 'kopfst', { rund: 0.12, n: 50 });
  drin(
    c,
    T.kopfst.p,
    () => {
      // Seite blaugrau mit Glanz, Vorderseite violett, darunter harter schwarzer Schatten
      fleck(c, P('16,256 36,263 74,280 100,298 106,312 114,344 104,348 64,337 28,318 22,292'), '#2b0737', 0.75, 0.8, 0.1);
      fleck(c, P('-60,250 4,252 12,280 18,316 -60,320'), '#26324a', 0.6, 3, 0.1);
      linie(c, P('4,256 9,284 14,316'), '#56657c', 6, { bl: 3, a: 0.55 });
      fleck(c, P('-60,322 16,318 28,320 64,339 104,350 118,352 112,366 86,380 58,370 -60,350'), '#0b0b0d', 0.9, 2, 0.1);
    },
    0.12,
  );
  linie(c, P('16,258 21,280 27,308'), '#6d6796', 0.9, { a: 0.8, rund: 0.1 });
  linie(c, P('17,259 36,267 46,276'), '#cfcae4', 1.1, { a: 0.75, rund: 0.1 });
  linie(c, P('46,276 74,281 100,299 106,310 118,350'), '#1a0a24', 1.2, { a: 0.9, rund: 0.1 });
  // Lichtkante auf der Lehne unter der Stuetze, Glanzpunkte an den Halterungen
  linie(c, P('-20,343 6,350 18,356 34,363 60,370 86,378 126,390'), '#8078c0', 1.1, { a: 0.85, rund: 0.08 });
  fleck(c, P('20,354 27,356 31,361 24,360'), '#9fd2ff', 1, 0.7);
  fleck(c, P('77,373 83,375 86,379 79,378'), '#d6d8ff', 1, 0.7);
};
export const saeuleC = (c) => {
  // links neben der Stuetze: Himmel, darunter und darueber die weisse hintere Saeule (nur am Schluss des Schwenks im Bild)
  fleck(c, P('-160,226 8,230 10,300 -14,350 -160,356'), '#3f9ee4', 1, 0, 0);
  fleck(c, P('-160,240 -30,252 -30,262 -160,262'), '#8fb8ea', 0.8, 2);
  fleck(
    c,
    P('-160,222 -60,222 -30,226 12,227 23,229 21,243 10,238 -12,240 -34,231 -48,234 -36,249 -40,252 -58,236 -160,234'),
    '#c9ccc6',
    1,
    0.4,
    0.05,
  );
  fleck(c, P('-31,282 -20,326 -14,345 -40,347 -48,356 -160,362 -160,470 -52,318'), '#d6dadb', 1, 0.4, 0.05);
};
// weisse Halteclips an der Dachkante hinter der Stuetze
export const clips = (c) => {
  fleck(c, P('26,254 34,253 44,258 46,266 40,268 30,262'), '#b9bcb8', 1, 0.4, 0.2);
  fleck(c, P('28,254 35,253.6 42,258 38,261 30,258'), '#f4f5f2', 1, 0.5, 0.2);
  fleck(c, P('-20,238 8,240 20,244 20,254 12,250 -2,245 -20,245'), '#c4c7c0', 1, 0.5, 0.15);
};
export const lehne = (c) => {
  teil(c, 'lehne', { rund: 0.08, n: 70 });
  // Quernaehte im Polster: dunkle Mulde, feine rote Lichtlinie, manchmal gebrochen
  for (const [p, a, s] of [
    ['56,454 90,456 130,462 160,467', 0.75],
    ['76,512 92,508 130,509 156,508', 0.9],
    ['74,519 100,513 156,512', 0.5],
    ['94,563 114,558 136,560', 0.8, [22, 9]],
    ['108,628 130,632 160,636', 0.35],
  ]) {
    const q = P(p);
    fleck(c, [...q, ...q.map(([x, y]) => [x, y - 5]).reverse()], '#31001c', 0.55 * a, 1.6, 0.1);
    linie(c, q, '#c81c4e', 1.1, { a, bl: 0.25, strich: s, rund: 0.2 });
  }
  linie(c, P('112,634 124,676 136,722'), '#e8405a', 1, { a: 0.5, strich: [1.6, 2.4] });
  // Glut vom Polster an der Wange
  linie(c, P('82,540 96,584 114,650'), '#8a0a34', 4, { bl: 2.4, a: 0.5 });
};
export const lehnenschatten = (c, t) => {
  // Schattenkante der Dachoeffnung wandert die Lehne hinunter
  const y = lerp(436, 552, ss(0.33, 1.07, t));
  drin(
    c,
    T.lehne.p,
    () => fleck(c, P(`0,330 260,330 280,${y + 30} 200,${y + 14} 150,${y + 4} 100,${y - 6} 40,${y - 10} 0,420`), '#23032e', 0.82, 7, 0.1),
    0.08,
  );
};
const KANTE = P('22,357 31,365 45,412 62,478 80,540 94,584 112,650 128,710 134,734');
const neben = (d, von = 0, bis) => KANTE.slice(von, bis).map(([x, y]) => [x + d, y]);
export const wange = (c) => {
  teil(c, 'wange', { rund: 0.12, n: 70 });
  drin(
    c,
    T.wange.p,
    () => {
      // Lederwoelbung: grauer Grat, dunkelblaue Kehle, blauer Schein an der Kante
      linie(c, P('-2,362 12,412 28,472 46,532 66,592 90,656 114,712 128,740'), '#5d6876', 8, { a: 0.42, bl: 4 });
      linie(c, neben(-9), '#122446', 7, { a: 0.55, bl: 3.4 });
      linie(c, neben(-3.4, 1, 6), '#2c4a9c', 4, { a: 0.5, bl: 2 });
      for (const [x, y, n, sd] of [
        [6, 396, 34, 61],
        [26, 466, 40, 62],
        [50, 548, 50, 63],
        [82, 634, 44, 64],
      ])
        narben(c, [x, y], { n, rx: 5, ry: 42, rot: -0.33, l: 1.6, a: 0.26, hell: '#a7b4c8', dunkel: '#1a202e', w: 0.8, sd, dir: 1.2 });
      // warmer Glanz unten an der Kante
      fleck(c, P('104,664 116,684 134,734 126,742 114,716 104,690'), '#7a5c50', 0.5, 4);
      narben(c, [122, 708], { n: 70, rx: 5, ry: 30, rot: -0.33, l: 2, a: 0.75, hell: '#e8c8a0', dunkel: '#3a2a24', w: 0.8, sd: 65, dir: 1.2 });
    },
    0.12,
  );
  linie(c, neben(0.8), '#150a20', 1.6, { a: 0.7, rund: 0.1 });
  linie(c, neben(0, 0, 6), '#8d78d2', 1, { a: 0.75, rund: 0.1 });
  linie(c, neben(0.3), '#c9b8f0', 0.8, { a: 0.6, strich: [3.4, 2.1], rund: 0.1 });
  linie(c, neben(1.8, 4), '#d8506c', 0.9, { a: 0.6, strich: [1.4, 3], rund: 0.1 });
};
export const wangenlicht = (c, t) => {
  // Sonnenfleck auf der Seitenwange: zieht sich mit der Drehung des Wagens zur Kante hin zusammen
  const u = ss(0.36, 1.0, t),
    A = P('9,412 20,404 32,420 45,450 62,500 80,549 60,537 40,527 24,524 5,525'),
    B = P('48,496 49,484 55,478 64,498 72,522 80,545 66,536 56,530 50,526 44,522'),
    p = A.map(([x, y], i) => [lerp(x, B[i][0], u), lerp(y, B[i][1], u)]);
  drin(
    c,
    p,
    () => {
      fleck(c, p, '#625a60', lerp(0.92, 0.7, u), 0, 0.1);
      // rechts und oben laeuft das Licht in den Schatten aus
      linie(c, p.slice(1, 6), '#3b2f3e', lerp(18, 9, u), { bl: 6, a: 0.8 });
      const x0 = lerp(2, 36, u);
      linie(
        c,
        [
          [x0 + 6, 400],
          [x0 + 16, 440],
          [x0 + 34, 502],
          [x0 + 46, 540],
        ],
        '#a29a9b',
        lerp(10, 5, u),
        { a: lerp(0.8, 0.4, u), bl: 3 },
      );
      linie(
        c,
        [
          [x0 + 8, 408],
          [x0 + 17, 444],
          [x0 + 32, 494],
        ],
        '#e2dcda',
        3,
        { a: lerp(0.65, 0.1, u), bl: 1.4 },
      );
      if (u < 0.95)
        narben(c, [x0 + 22, 462], {
          n: 80,
          rx: 4,
          ry: 60,
          rot: -0.3,
          l: 1.8,
          a: 0.9 * (1 - u),
          hell: '#ffffff',
          dunkel: '#6a5c60',
          w: 1,
          sd: 5,
          dir: 0.2,
        });
      fleck(c, P(`${p[0][0] - 8},396 60,396 60,${lerp(420, 486, u)} ${p[0][0] - 8},${lerp(418, 484, u)}`), '#33363f', 0.7, 6);
    },
    0.1,
  );
};
// Dunkler Fond links neben der Lehne: Ruecksitz mit blauer Armlehne, wandert beim Bremsen nach oben
export const fond = (c, t) => {
  const f = t * 30,
    hoch = f < 20 ? lerp(4, -35, Math.max(0, f - 2) / 18) : lerp(-35, -56, Math.min(1, (f - 20) / 15)),
    kante = P('-46,346 -48,440 -47,500 -41,552 -30,600 -20,640 -5,690 7,728 18,750 29,770 43,771 44,800 41,832'),
    flur = [...kante, [44, 1000], [-260, 1000], [-260, 346]];
  fleck(c, flur, '#05040d', 1, 0.8, 0.02);
  drin(
    c,
    flur,
    () => {
      c.save();
      c.translate(0, f > 36.5 ? hoch - 36 : f > 35.5 ? hoch - 14 : hoch);
      const g = c.createLinearGradient(0, 646, 0, 720);
      g.addColorStop(0, '#2c4a86');
      g.addColorStop(0.3, '#22366e');
      g.addColorStop(1, '#17223e');
      fleck(c, P('-260,640 -70,643 -20,648 -12,652 -2,698 -30,711 -62,725 -260,760'), g, 1, 1.2, 0.05);
      linie(c, P('-120,744 -62,725 -30,711 -4,698.6'), '#7d86a0', 1.1, { a: 0.6, bl: 0.5 });
      fleck(c, P('-260,800 -66,782 -30,764 0,745 8,744 12,764 36,782 34,788 -66,785 -260,808'), '#1a2650', 0.95, 1.4, 0.04);
      fleck(c, P('-260,808 -66,785 34,788 60,800 60,1000 -260,1000'), '#04030f', 1, 1.4, 0.04);
      c.restore();
      if (f > 34) {
        if (f < 35.5) c.translate(-6, 22);
        fleck(c, P('-260,820 -36,826 10,846 54,871 13,909 -30,955 -260,1000'), '#25232c', 0.95, 2.5);
      }
    },
    0.02,
  );
  linie(c, kante, '#17181f', 1.6, { a: 0.7, rund: 0.02, bl: 0.6 });
};
