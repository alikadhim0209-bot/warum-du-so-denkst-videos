// Dales Auto (Szene A): Lenkrad von der Seite, Lenksaeule mit wanderndem Schatten und der Zuendschlosskasten.
import { rng, lerp, clamp } from './engine.js';
import { fleck, linie, flaeche } from './mal.js';
import { T } from './innenmasse.js';
import { T2 } from './innenflaechen.js';
import { P, teil, drin, korn } from './innenoben.js';

export const rad = (c) => {
  // Innenseite: warmes Licht, oben Rot, zur rechten Kante Braun und weich auslaufend
  teil(c, 'radinnen', { rund: 0.2, n: 40 });
  fleck(c, P('462,460 456,478 447,498 437,518 431,530 436,524 446,508 458,484 466,464'), '#7a5a30', 0.6, 2.4);
  linie(c, P('452,472 440,490 430,506 421,524'), '#30202a', 8, { a: 0.9, bl: 2.4 });
  linie(c, P('455,474 446,491 437,508 429,524'), '#8a5236', 3.4, { a: 0.8, bl: 1.6 });
  linie(c, P('450,488 441,504 433,520'), '#8a6040', 2, { a: 0.6, bl: 1.2 });
  linie(c, P('458,480 451,496 444,512'), '#4a3c44', 5, { a: 0.7, bl: 1.8 });
  fleck(c, P('461,452 467,450 467,459 460,465 456,464'), '#6a5a64', 0.8, 1.2);
  // Kranz: schwarzblaues Leder
  teil(c, 'radkranz', { rund: 0.2, n: 60 });
  drin(
    c,
    T2.radkranz.p,
    () => {
      linie(c, P('430,452 418,466 404,484 392,502 380,526 366,560 352,594 340,632'), '#33466a', 5, { a: 0.5, bl: 3, rund: 0.25 });
      linie(c, P('432,474 420,492 408,512 396,534 384,556 370,584'), '#2c4a72', 6, { a: 0.4, bl: 4, rund: 0.25 });
      fleck(c, P('424,468 440,448 452,438 464,444 464,456 450,466 436,484'), '#1a2358', 0.55, 5);
      fleck(c, P('456,440 466,446 468,456 460,464 455,456'), '#4a5a78', 0.5, 2);
      linie(c, P('458,466 449,478 439,490 429,505 419,523 408,541 398,556 388,572 377,592 366,612 356,634 346,662'), '#0b0c14', 7, {
        a: 0.75,
        bl: 2.6,
        rund: 0.25,
      });
      linie(c, P('404,545 392,563 381,581 370,602 360,624 352,644 346,662'), '#5a3c28', 7, { a: 0.75, bl: 2.2, rund: 0.25 });
      korn(c, P('404,484 430,456 440,480 410,530 372,592 350,640 340,630 366,560'), 260, {
        hell: '#5f7ba6',
        dunkel: '#0a0f1c',
        a: 0.3,
        w: 0.8,
        l: 2,
        dir: [-0.5, 0.85],
        sd: 12,
      });
    },
    0.2,
  );
  // helle Oberkante oben, rote Naht am Uebergang
  linie(c, P('428,453 440,442.6 451,437.6 460,440'), '#5d6f9a', 1, { a: 0.6, rund: 0.25 });
  linie(c, P('466,456 459,464 449,476 439,489 429,504 420,520'), '#7a3420', 1.2, { a: 0.8, bl: 0.3, rund: 0.2, strich: [9, 1.4, 4, 1] });
  linie(c, P('461,462 452,472 443,484'), '#a88890', 0.8, { a: 0.55, bl: 0.3 });
  // untere Innenkante: schmales, helles Kantenlicht, dahinter weicher Schatten und zwei feine Linien der Speiche
  linie(c, P('412,530 402,546 392,563 382,581'), '#6a4c38', 2.6, { a: 0.7, bl: 1, rund: 0.2 });
  linie(c, P('392,567 382,585 371,606 361,628 354,645 349,660'), '#2a1a18', 4, { a: 0.7, bl: 1.6, rund: 0.2 });
  linie(c, P('386,570 380,581 370,601 360.4,623 353,641 347.6,657'), '#c8a684', 1.6, { a: 0.95, rund: 0.2, bl: 0.4 });
  linie(c, P('372,597 361,621 353.6,639'), '#ead2b4', 0.9, { a: 0.75, rund: 0.2, bl: 0.2 });
  linie(c, P('410,543 401,560 391,580'), '#0d0f1a', 4.4, { bl: 0.8 });
  linie(c, P('408,539 398,557 388,577'), '#6e6058', 1.1, { a: 0.75, bl: 0.4 });
  linie(c, P('411,543 402,561 393,578'), '#8a88a0', 1, { a: 0.6, bl: 0.4 });
};
// ---------- Lenksaeule ----------
export const saeule = (c) => {
  fleck(c, P('444,548 484,560 500,600 508,664 497,656 470,630 446,608 440,580'), '#565c72', 1, 0.6);
  // Dunkle Trennkante gegen die Tuer, rechts unten runde Ecke
  fleck(c, P('470,634 500,666 530,699 548,715 558,720 572,700 590,690 590,712 560,728 540,716 500,676 466,642'), '#2a1f22', 0.35, 4);
  teil(c, 'saeuleHellA', { rund: 0.08, n: 70, weich: 0.5 });
  fleck(c, P('500,566 556,592 584,604 584,640 560,626 520,600'), '#6f7590', 0.4, 9);
  fleck(c, P('470,618 500,646 540,690 566,692 556,718 530,699 500,666 470,634'), '#464b5e', 0.4, 5);
  linie(c, P('470,555 500,568.4 530,582.4 556,596 584,605'), '#9298ae', 1, { a: 0.55, bl: 0.3 });
  linie(c, P('470,634 500,666 530,699 547,714 556,719 565,708 572,688 577,660'), '#23263a', 1.2, { a: 0.7, rund: 0.12 });
  // Schlitz mit Schattenkante und silbernem Ende
  fleck(c, P('463,593 480,602.6 500,615 530,635 560,656 575,666 573,676 556,667 530,648 500,627 468,604'), '#43404e', 0.95, 0.8, 0.05);
  linie(c, P('462,592.6 480,602 500,614 530,634 560,655 575,665'), '#1c1a24', 1.4, { a: 0.9, rund: 0.05, strich: [11, 0.8, 5, 0.6] });
  linie(c, P('476,598 500,612 530,632 562,654.4'), '#a4aac0', 1, { a: 0.7, rund: 0.05, strich: [16, 3, 7, 2] });
  linie(c, P('468,605 500,628 530,649 552,666'), '#6d6a7a', 1, { a: 0.5 });
  fleck(c, P('560,664 567,665 575,669 574,680 564,676 559,671'), '#8b90a4', 0.95, 0.7, 0.1);
  linie(c, P('562,658 568,662 575,667'), '#e9ecf6', 1.3, { a: 0.9 });
  linie(c, P('563,663 573,669'), '#2a2c38', 1.6, { a: 0.8 });
};
// Schatten des Lenkrads auf der Saeule: seine Kante wandert beim Bremsen nach rechts. Davor der Hebel
const SCHATTENKANTE = [
  [0, 454, 458],
  [11, 455, 462],
  [14, 457, 464],
  [20, 475, 484],
  [32, 486, 495],
];
// Schattenkante laeuft mit der Drehung des Wagens ueber die Saeule
export const saeulenschatten = (c, t) => {
  const f = t * 30;
  let j = 0;
  while (j < SCHATTENKANTE.length - 2 && SCHATTENKANTE[j + 1][0] <= f) j++;
  const [A, B] = [SCHATTENKANTE[j], SCHATTENKANTE[j + 1]],
    u = clamp((f - A[0]) / (B[0] - A[0])),
    o = lerp(A[1], B[1], u),
    v = lerp(A[2], B[2], u);
  c.save();
  c.beginPath();
  for (const [x, y] of [
    [380, 520],
    [o - 6, 520],
    [o, 556],
    [lerp(o, v, 0.7), 590],
    [v, 625],
    [v + 1, 670],
    [380, 670],
  ])
    c.lineTo(x, y);
  c.clip();
  flaeche(c, T.saeuleD, { rund: 0.12, n: 40 });
  teil(c, 'saeuleDunkelA', { rund: 0.1, n: 60 });
  fleck(c, P('404,566 420,560 440,572 446,590 430,592 410,584'), '#0c0f18', 0.7, 5);
  fleck(c, P('446,548 470,560 484,590 474,596 456,574'), '#27426a', 0.4, 6);
  linie(c, P('450,590 470,604 484,612'), '#46546c', 1, { a: 0.6 });
  c.restore();
  linie(
    c,
    [
      [o, 556],
      [lerp(o, v, 0.7), 590],
      [v, 625],
    ],
    '#26324a',
    1.6,
    { a: 0.5, bl: 1 },
  );
  // Hebelkopf
  fleck(c, P('420,582 432,579 442,584 441,595 434,601 424,597'), '#0c111b', 1, 0.8, 0.3);
  fleck(c, P('424,583 431,581 437,584 438,591 433,589 428,587'), '#2c62a0', 0.9, 1);
  linie(c, P('426,583 434,585 438,591'), '#7fb4e6', 0.8, { a: 0.6, bl: 0.4 });
  linie(c, P('433,601 438,593 446,588 454,582'), '#8b8d96', 1.1, { a: 0.85 });
  linie(c, P('433,597 441,592 449,586'), '#0b0d14', 1.6, { a: 0.7 });
};
// ---------- Kasten mit Zuendschloss ----------
export const kasten = (c) => {
  // blaue Kappe hinter dem Kasten
  teil(c, 'kastenKappe', { rund: 0.2, n: 40, plus: 1 });
  linie(c, P('582,588 592,580 612,577 640,581'), '#6f86b8', 1, { a: 0.5, bl: 0.4 });
  teil(c, 'kastenA', { rund: 0.18, n: 60, weich: 0.8 });
  drin(
    c,
    T2.kastenA.p,
    () => {
      fleck(c, P('584,612 594,602 597,650 596,716 586,704'), '#8a849c', 0.35, 4);
      fleck(c, P('606,596 626,604 630,660 626,736 608,732'), '#606a8c', 0.3, 7);
      teil(c, 'kastenSeite', { rund: 0.06, n: 40, weich: 1.4, plus: 1 });
      // Schlagschatten der Konsole mit scharfer linker Kante
      fleck(c, P('650,670 690,660 690,760 637.6,744 640,716 644,690'), '#2c3352', 0.92, 0.9, 0.02);
      linie(c, P('588,714 594,728 606,737 622,742 642,747 672,752'), '#241d2a', 7, { bl: 2.6, a: 0.75, rund: 0.2 });
    },
    0.18,
  );
  linie(c, P('586,702 592,723 604,735 620,740 640,745 672,751'), '#17131c', 1.6, { a: 0.7, rund: 0.2 });
  linie(c, P('585,628 586,614 590,603 598,593 610,589 622,592 634,600 648,606'), '#b4b2c4', 0.9, { a: 0.45, rund: 0.2 });
  // Zuendschlossring: Oeffnung mit braungruenem Spiegelbild
  fleck(c, P('636,634 647,634.6 651,645 647,656 636,657.6 629,651 630,639'), '#584a50', 0.95, 1, 0.2);
  fleck(c, P('634,638 646,638 647,648 634,650'), '#6f606c', 0.85, 2.2);
  fleck(c, P('633,649 649,648 646,656 637,657'), '#3a2f22', 0.8, 1.6);
  const R = rng(5);
  for (let i = 0; i < 8; i++) {
    const x = 632 + R() * 14,
      y = 645 + R() * 9;
    fleck(
      c,
      [
        [x, y],
        [x + 1.6, y + 0.4],
        [x + 1, y + 1.6],
      ],
      R() < 0.5 ? '#8a7a3a' : '#17140c',
      0.6,
      0.3,
    );
  }
};
export const ring = (c) => {
  c.save();
  // Zuendschloss: schmaler heller Ring, links als dicke Sichel ueberstrahlt
  c.translate(102.4 - 4.6, 103.7);
  c.scale(0.84, 0.84);
  const p = P('652,636.4 645,634 637,635 629.6,641 627,649 629.4,656.6 636,661.6 644,662 650,660');
  linie(
    c,
    p.map(([x, y]) => [x, y + 0.6]),
    '#1f1808',
    4,
  );
  linie(c, p, '#b99c4c', 2.4);
  linie(c, p, '#fff8dc', 1.5, { bl: 0.2 });
  fleck(c, P('636,637 630.6,642 628.4,649 630.6,656 636,660 633.6,654 632.8,648 634,641.6'), '#fbe9b0', 0.95, 0.7, 0.2);
  c.restore();
};
