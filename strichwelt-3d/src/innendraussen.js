// Dales Auto (Szene A): was hinter den Scheiben liegt - Himmel mit Schlieren, Wolken, Wolkenbank ueber dem Armaturenbrett.
import { rng } from './engine.js';
import { flaeche, fleck, linie, schritte } from './mal.js';
import { T2 as T } from './innenflaechen.js';
import { P, teil, drin } from './innenoben.js';

// Wolke mit hartem Umriss, hellem Koerper und blauem Bauch
const wolke = (c, n, bauch, licht, { a = 0.75, col = '#b3c0ec', hell = '#dfe0ea' } = {}) => {
  teil(c, n, { rund: 0.35, weich: 0.5 });
  drin(
    c,
    T[n].p,
    () => {
      fleck(c, P(bauch), col, a, 1.2, 0.2);
      fleck(c, P(licht), hell, 0.55, 1.6, 0.3);
    },
    0.35,
  );
};
const R = rng(77);
const schleier = (c, p, n, br, a, col = '#8cc4ff') => {
  for (let i = 0; i < n; i++) {
    const u = (R() * (p.length - 1)) % (p.length - 1),
      k = Math.floor(u),
      v = u - k,
      x = p[k][0] + (p[k + 1][0] - p[k][0]) * v + (R() - 0.5) * br * 1.6,
      y = p[k][1] + (p[k + 1][1] - p[k][1]) * v + (R() - 0.5) * br,
      w = br * (0.4 + R() * 0.8),
      h = br * (0.7 + R() * 1.6);
    fleck(
      c,
      [
        [x - w, y],
        [x - w * 0.2, y - h],
        [x + w, y - h * 0.3],
        [x + w * 0.3, y + h],
      ],
      col,
      a * 0.4,
      8,
      0.5,
    );
  }
};
export const aussen = (c) => {
  flaeche(c, { p: P('60,-100 880,-100 880,620 60,620'), f: T.himmel.f }, { rund: 0, n: 100 });
  flaeche(c, { p: P('60,200 330,240 440,300 600,390 600,620 60,620'), f: T.seitenfenster.f }, { rund: 0, n: 60 });
  // Schlieren im Seitenfenster: breite tuerkise Bahnen, die schraeg nach rechts unten laufen
  for (const [p, a] of [
    ['262,306 290,314 330,344 372,364 356,372 318,356 286,340 262,326', 0.42],
    ['376,378 402,392 436,412 470,430 460,440 420,424 392,408 370,390', 0.5],
    ['338,300 392,300 424,322 446,344 436,356 410,350 372,326', 0.5],
    ['286,372 330,362 352,372 340,392 300,392', 0.22],
  ])
    fleck(c, P(p), '#5fd0ee', a * 0.85, 9);
  for (const [p, a] of [
    ['300,302 330,304 356,326 382,352 352,344 318,326', 0.3],
    ['262,338 300,352 330,372 300,374 264,364', 0.32],
    ['386,362 420,372 418,392 392,380', 0.3],
  ])
    fleck(c, P(p), '#1f86dc', a, 9);
  // Wolkenschlieren im grossen Himmel: faserige Schleier aus vielen kleinen, weichen Tupfen entlang einer Bahn
  for (const [p, n, br, a] of [
    ['486,86 480,120 474,160 470,200', 16, 9, 0.06],
    ['494,92 498,112', 6, 6, 0.12],
    ['578,150 570,172 564,200 556,222', 20, 8, 0.13],
    ['586,98 580,122', 7, 6, 0.12],
    ['652,96 676,98 690,96', 10, 8, 0.1],
    ['648,110 640,150 636,196', 14, 9, 0.07],
    ['490,176 502,190 496,214', 10, 10, 0.08],
    ['540,226 536,260 530,296', 12, 10, 0.07],
    ['486,240 486,262', 6, 8, 0.09],
    ['630,20 660,34', 8, 10, 0.05],
    ['520,330 580,350 640,340', 12, 14, 0.06],
  ])
    schleier(c, P(p), n, br, a);
  for (const [p, a] of [
    ['590,150 640,130 660,170 640,230 600,250 584,200', 0.2],
    ['500,40 560,20 610,50 600,80 540,90', 0.14],
    ['660,130 720,120 740,180 690,220 662,190', 0.16],
  ])
    fleck(c, P(p), '#0f56b6', a * 0.5, 22);
  wolke(c, 'wolkeGross', '418,388 444,387 470,381.6 492,383 520,390 560,396 560,414 418,404', '452,356 480,352 500,362 470,374 440,378');
  wolke(c, 'wolkeKlein', '338,412 348,409.6 356,412.6 366,410 380,413 372,419 344,418', '350,403 358,402 364,405 356,408', {
    a: 0.5,
    col: '#93c0ea',
  });
  wolke(c, 'wolkeReihe', '253,422 280,419 310,421 344,429 330,432 254,430', '262,410 270,406 282,414 300,413 328,413 320,418 280,418', {
    a: 0.35,
    col: '#a6c8ee',
  });
  fleck(c, P('250,428 300,428 350,430 420,440 500,444 500,470 250,470'), '#8fd0ee', 0.5, 6);
};
// Wolkenbank rechts hinter dem Armaturenbrett: zwei uebereinander geschobene Baender
export const wolkenbank = (c) => {
  fleck(c, P('560,400 580,384 610,380 640,377 668,377 690,384 720,389 760,392 890,396 890,412 560,412'), '#a9c0f0', 1, 0.7, 0.2);
  fleck(c, P('700,398 740,400 890,402 890,412 690,412'), '#6fb0ee', 0.8, 2);
  fleck(
    c,
    P(
      '566,376 582,370 602,369.6 612,366 624,362 632,358 648,358.6 664,361 672,367 679,374 681,379 676,378 666,375 640,375.4 622,376.6 606,381 580,388',
    ),
    '#d3dbf2',
    1,
    0.5,
    0.15,
  );
  fleck(c, P('681,373 700,372 720,374.4 760,376 890,380 890,392 740,389 700,388 684,385'), '#ced6ee', 1, 0.5, 0.15);
  fleck(c, P('690,376 712,375 722,380 704,383'), '#dfd6e4', 0.8, 1.6);
  fleck(c, P('608,370 632,362 644,364 624,371'), '#dcd2e6', 0.6, 1.6);
  linie(c, P('682,384.6 700,384 716,385'), '#eef2ff', 1, { a: 0.7 });
};
// A-Saeule: dunkler Holm, weisse Verkleidung, darunter die schmale Fensterfuge; oben die schwarze Dachdichtung
export const saeuleA = (c) => {
  // Dachdichtung ueber dem Seitenfenster: breites schwarzes Band, graue Linie, helle Glaskante
  fleck(c, P('-420,240 230,240 330,248 344,268 350,279 230,276.4 100,275 -420,280'), '#040406', 1, 0, 0.05);
  linie(c, P('-420,275 100,270.6 230,272.4 344,276.6'), '#77757c', 1.4, { rund: 0.05, a: 0.8 });
  linie(c, P('-420,281.6 100,276.6 230,278 352,282'), '#a9d6ee', 0.8, { rund: 0.05, a: 0.7 });
  teil(c, 'saeuleHell', { rund: 0.12 });
  drin(
    c,
    T.saeuleHell.p,
    () => {
      fleck(c, P('412,286 424,292 438,304 432,314 418,304 408,294'), '#a9a7a9', 0.75, 3);
      fleck(c, P('392,276 404,288 416,296 408,298 392,288'), '#bfc4cc', 0.6, 2.5);
      linie(c, P('344,266 378,268.6 402,287 440,305'), '#aeb4c0', 1, { a: 0.7 });
      linie(c, P('480,354 540,394 562,408'), '#d9cfc4', 2.4, { a: 0.7, bl: 0.8 });
    },
    0.12,
  );
  teil(c, 'saeuleDunkel', { rund: 0.12 });
  linie(c, P('376,266 388,272 402,284 440,302 500,340 560,378 592,399'), '#0f1311', 1.1, { rund: 0.1, a: 0.8 });
  // Lichtsaum aussen, davor eine feine dunkle Unterbrechung
  linie(c, P('434,282 480,310 540,347 580,375 610,396'), '#1b2630', 1.6, { rund: 0.1, a: 0.8 });
  linie(c, P('437,280.6 482,308 542,345 582,373 612,394'), '#c4dcf6', 1.1, { rund: 0.1, a: 0.85 });
  linie(c, P('586,376 612,394'), '#f7fbff', 1.6, { rund: 0.1 });
  linie(c, P('580,367 590,373.6 598,381'), '#0e141c', 1, { a: 0.7 });
  // Fensterfuge unter der Verkleidung
  linie(c, P('338,270 346,276 360,283.6'), '#08090c', 2, { rund: 0.1 });
  linie(c, P('362,284.6 378,293.6 420,320 470,352'), '#0a0c12', 1.7, { rund: 0.05 });
  fleck(c, P('466,349 540,397.6 562,411 552,414 530,400 480,364'), '#77747e', 1, 0.3, 0.05);
  linie(c, P('466,349 540,397.4 564,412'), '#0b0c12', 1.4, { rund: 0.05 });
  linie(c, P('478,363 530,401 550,414'), '#b9d4ea', 0.8, { rund: 0.05, a: 0.7 });
};
// Rahmen der Frontscheibe mit Siebdruckpunkten
export const rahmen = (c) => {
  teil(c, 'rahmen', { rund: 0.2, n: 60 });
  // tiefer Schatten neben Lampenleiste und Blende, laeuft weich in den Rahmen aus
  fleck(
    c,
    P('330,-420 366,-420 372,-260 392,-160 402,-60 410,0 416,60 420,120 420,200 416,262 398,262 380,120 380,-120 320,-300'),
    '#050507',
    1,
    2.6,
    0.3,
  );
  linie(c, P('384,-160 398,-40 410,60 414,140 414,220'), '#000002', 6, { bl: 2, a: 0.7 });
  // Punktraster: oben fuenf versetzte Reihen, unten verschmelzen sie zu feinen Linien
  const mitte = P('462.6,-420 460.6,-300 460.6,-160 462.6,-60 464.6,0 464.6,60 464.6,110 463.4,160 460,200 453.6,235 445.6,260 436,280');
  linie(
    c,
    mitte.map(([x, y]) => [x + 3.4, y]),
    '#2456a4',
    8,
    { a: 0.45, bl: 1.6 },
  );
  linie(
    c,
    mitte.map(([x, y]) => [x - 0.6, y]),
    '#1a2436',
    2.4,
    { a: 0.9, bl: 0.5 },
  );
  for (const [dx, r, a] of [
    [0.4, 1.05, 0.95],
    [2.6, 1.05, 0.95],
    [4.8, 1, 0.9],
    [7, 0.85, 0.75],
    [9.4, 0.55, 0.5],
  ])
    schritte(mitte, 2.9).forEach(([x, y, w], i) => {
      const zu = Math.max(0, Math.min(1, (y - 90) / 110)),
        q = dx * (1 - 0.42 * zu),
        px = x + q * Math.sin(w),
        py = y - q * Math.cos(w) + (i % 2 ? 0 : 0.8) + dx * 0.55;
      c.save();
      c.translate(px, py);
      c.rotate(w);
      // heller Zwischenraum, dann der Punkt
      c.globalAlpha = a * 0.35;
      c.fillStyle = '#6fa6ec';
      c.fillRect(-1.5, -1.3 - r * 0.8, 3, 0.8);
      c.globalAlpha = a * (1 - 0.35 * zu);
      c.fillStyle = '#0d1a38';
      c.beginPath();
      c.ellipse(0, 0, r * (1.15 + 0.9 * zu), r * (0.95 - 0.35 * zu), 0, 0, 7);
      c.fill();
      c.restore();
    });
  for (const d of [1, 3.2, 5.4])
    linie(
      c,
      P(`${463 + d},150 ${460 + d},195 ${454 + d},232 ${446 + d},258 ${436.6 + d},280`),
      d === 3.2 ? '#7fb4f0' : '#12264e',
      d === 3.2 ? 1 : 1.2,
      { a: 0.6 },
    );
  fleck(c, P('419,268 421.6,268.6 422.4,271 420,270.6'), '#e6e9ea', 0.95, 0.2);
};
// weisser Wagen, der in den ersten Bildern draussen vorbeihuscht: Dachlinie, Fensterband, verwischter Koerper
export const vorbei = (c) => {
  c.save();
  c.beginPath();
  c.rect(0, 0, 170, 44);
  c.clip();
  fleck(c, P('4,9 30,6 90,4 150,5 166,12 170,30 170,44 20,44 26,30 14,22'), '#d6dbe2', 0.95, 1.4, 0.2);
  fleck(c, P('8,10 60,7 110,7 150,9 150,15 60,15 18,17'), '#eef2f4', 0.9, 1);
  fleck(c, P('42,36 60,20 90,16 116,18 128,34 120,44 46,44'), '#97a0ab', 0.8, 2.4, 0.2);
  fleck(c, P('92,14 130,10 152,14 150,36 116,40 100,28'), '#e9e4ea', 0.9, 3);
  fleck(c, P('126,16 146,8 164,16 162,30 140,32'), '#4d86cc', 0.75, 2);
  linie(c, P('3,9.6 20,7 60,4.6 110,3.6 146,4.6 168,15'), '#0a1218', 2, { rund: 0.4 });
  fleck(c, P('0,9 6,6.6 10,9 5,12'), '#0c1c22', 1, 0.5);
  linie(c, P('10,17 36,13 70,12'), '#1b242a', 1.2, { a: 0.8 });
  linie(c, P('18,20 32,24 44,30'), '#4a565e', 1, { a: 0.6 });
  c.restore();
};
// Himmel rechts der A-Saeule am Ende der Szene (Bilder 33-36): eine lange weisse Wolkenbank ueber blauem Dunst.
// SAEULE: Oberkante der A-Saeule je Bild, alles darunter bleibt frei
const SAEULE = [
  [33, 430, 290, 610, 400],
  [35, 405, 318, 610, 440],
  [36, 378, 345, 600, 492],
];
export const himmelende = (c, t) => {
  const f = Math.max(33, Math.min(36, t * 30)),
    i = f < 35 ? 0 : 1,
    u = (f - SAEULE[i][0]) / (SAEULE[i + 1][0] - SAEULE[i][0]),
    [, x0, y0, x1, y1] = SAEULE[i].map((v, k) => v + (SAEULE[i + 1][k] - v) * u),
    m = (y1 - y0) / (x1 - x0),
    d = f < 35 ? 6 - (f - 33) * 3 : (35 - f) * 6;
  c.save();
  c.beginPath();
  c.moveTo(x0 - 20, y0 - 20 * m);
  c.lineTo(x1 + 200, y1 + 200 * m);
  c.lineTo(900, -100);
  c.lineTo(x0 - 20, -100);
  c.closePath();
  c.clip();
  flaeche(c, { p: P('300,-100 900,-100 900,600 300,600'), f: T.himmelEnde.f }, { rund: 0, n: 60 });
  c.translate(0, d);
  for (const [x, y, r] of [
    [500, 300, 16],
    [560, 250, 20],
    [620, 290, 18],
    [650, 220, 16],
    [470, 240, 14],
  ])
    schleier(
      c,
      [
        [x, y],
        [x + 40, y + 14],
      ],
      12,
      r,
      0.05,
    );
  // blauer Dunst unter der Bank, dann das weisse Band mit weicher Unterkante
  fleck(c, P('440,362 520,360 700,362 780,366 780,392 690,394 640,398 560,396 500,384 450,372'), '#9dbdf2', 0.9, 3);
  fleck(c, P('470,374 560,376 640,372 700,374 700,386 600,388 520,386'), '#86b0ee', 0.6, 4);
  fleck(
    c,
    P(
      '404,384 416,369 430,357 448,344 464,344 478,349 490,344 504,340 520,339 534,348 550,357 590,360 620,353 640,346 664,349 682,359 720,358 780,362 780,372 700,369 640,366 590,369 540,367 480,368 440,370',
    ),
    '#d9dff3',
    1,
    1,
    0.25,
  );
  fleck(c, P('432,360 450,348 466,349 480,355 506,345 522,346 536,356 520,360 470,362'), '#f1eef6', 0.8, 2);
  fleck(c, P('600,362 640,351 664,354 676,362 640,362'), '#efecf6', 0.8, 2);
  linie(c, P('470,366 540,367 600,367 660,364'), '#b9cdf4', 1.4, { a: 0.8, bl: 0.6 });
  // zweiter Streif mit hellem Kopf
  fleck(c, P('546,397 556,392 590,390 606,384 620,379 630,384 632,392 612,396 580,399 556,400'), '#c9dcf6', 0.9, 1.2);
  linie(c, P('546,396 580,394 604,389 624,382'), '#f4f8ff', 2, { a: 0.9, bl: 0.6 });
  fleck(c, P('650,428 672,418 700,416 740,420 740,434 670,436'), '#d6e4f6', 0.7, 4);
  // heller Dunst ueber den Baeumen
  fleck(c, P('440,420 560,408 700,412 780,416 780,470 440,470'), '#86d6ee', 0.5, 9);
  for (const [x, y, r, col] of [
    [530, 470, 20, '#7db78c'],
    [566, 460, 24, '#6fae7e'],
    [604, 456, 26, '#86bd86'],
    [640, 462, 20, '#74b184'],
    [680, 458, 22, '#86bd86'],
  ])
    fleck(
      c,
      Array.from({ length: 11 }, (_, k) => [
        x + Math.cos(k * 0.571) * r * (0.8 + 0.25 * Math.sin(k * 5 + x)),
        y + Math.sin(k * 0.571) * r * 0.75 * (0.8 + 0.25 * Math.cos(k * 7 + x)),
      ]),
      col,
      0.75,
      2.4,
    );
  c.restore();
  // nach oben weich in den grossen Himmel ueberblenden
  c.save();
  const g = c.createLinearGradient(0, 70, 0, 250);
  g.addColorStop(0, '#000');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = g;
  c.fillRect(280, 0, 700, 260);
  c.restore();
};
// Fuss der A-Saeule: wird erst sichtbar, wenn das Armaturenbrett beim Schwenk nach unten rutscht
export const saeulenfuss = (c) => {
  fleck(c, P('540,362 592,399 640,430 760,506 760,540 660,470 582,423 536,394'), '#f4f1ee', 1, 0.6, 0);
  linie(c, P('566,404 600,428 660,466 750,524'), '#d9cfc4', 2.4, { a: 0.6, bl: 1 });
  fleck(c, P('560,372 580,372 610,394 640,414 700,452 760,490 760,508 640,431 592,400 556,376'), '#33362f', 1, 0.6, 0);
  linie(c, P('592,399 640,430 760,507'), '#0f1311', 1.2);
  linie(c, P('606,393 640,415.4 760,491'), '#14191c', 1.8);
  linie(c, P('608,392 642,414 760,488.6'), '#dbe8f6', 1.1, { strich: [9, 1.4, 4, 1] });
  fleck(c, P('540,396 562,410 584,424 640,462 760,540 740,540 620,460 560,418'), '#6b6770', 1, 0.4, 0);
  linie(c, P('540,397.4 582,423.4 660,473 760,540'), '#0b0c12', 1.8);
};
// Bild 36: die Siebdruckpunkte verschwimmen zu einem hellgrauen Schleier ueber dem Rahmen
export const rahmendunst = (c) => {
  const p = P('404,-420 470,-420 470,110 468,180 458,240 442,282 418,290 414,240 412,160 408,40 404,-160');
  fleck(c, p, '#7d8688', 0.55, 5);
  fleck(c, P('440,-420 472,-420 472,140 464,220 446,276 438,240 446,120 444,-100'), '#8fa4b8', 0.5, 5);
  const R = rng(61);
  for (let i = 0; i < 700; i++) {
    const y = -200 + R() * 470,
      x = 424 + R() * 46 - Math.max(0, y - 160) * 0.16;
    linie(
      c,
      [
        [x, y],
        [x + (R() - 0.5) * 3, y + 1 + R() * 3],
      ],
      R() < 0.55 ? '#aeb8c0' : '#33424e',
      1,
      { a: 0.25 + R() * 0.35 },
    );
  }
};
