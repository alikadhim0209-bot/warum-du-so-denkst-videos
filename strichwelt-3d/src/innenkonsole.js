// Dales Auto (Szene A): Konsole rechts mit Bedienplatte, Drehknoepfen und dem Bildschirm ueber dem Armaturenbrett.
import { lerp, ss } from './engine.js';
import { fleck, linie, kurve } from './mal.js';
import { T2 as T } from './innenflaechen.js';
import { P, teil, drin } from './innenoben.js';

export const tafel = (c) => {
  // schwarzer Rahmen und Fuss, davor das blaue Glas
  fleck(c, P('628,392 662,350 690,326 700,316 716,240 730,200 810,180 810,310 716,330 680,352 650,376'), '#14130f', 1, 0.6, 0.05);
  fleck(c, P('714,250 724,236 726,290 712,322 702,330 700,316'), '#1c2236', 0.9, 2);
  teil(c, 'tafelglas', { rund: 0.12, n: 60 });
  drin(
    c,
    T.tafelglas.p,
    () => {
      fleck(c, P('620,392 636,330 652,268 660,280 648,330 640,380'), '#2f78d0', 0.45, 5);
      fleck(c, P('652,268 700,186 760,68 768,80 712,190 664,280'), '#2f4fc0', 0.45, 4);
      fleck(c, P('690,250 706,230 706,300 684,330 676,300'), '#1546b4', 0.5, 6);
    },
    0.12,
  );
  // rahmenlose Kante unten: gruenschwarzer Streif mit feiner heller Linie
  linie(c, P('640,378 660,357 684,339 698,326 714,300'), '#22251a', 5, { a: 0.9, rund: 0.1 });
  linie(c, P('638,374 660,353 684,335 697,322 708,290'), '#7fb0e8', 0.7, { a: 0.5, rund: 0.1 });
  // Kennlinie: heller Zug, unten breiter
  const zug = P('712,176 700,206 692,232 684,256 676,276 670,292 660,310 650,326 646,336 644,350 641,356');
  linie(c, zug, '#2a7be0', 3, { a: 0.6, bl: 1, rund: 0.3 });
  linie(c, zug, '#7ff0fa', 1.6, { rund: 0.3 });
  linie(c, zug.slice(0, 7), '#e6ffff', 0.8, { rund: 0.3 });
  fleck(c, P('644,353 645,360 636,366 631,374 629,371 636,360'), '#d6f4ff', 0.95, 0.5, 0.2);
  // untere Ecke: tuerkise Bahnen, rosa Spiegelkante
  fleck(c, P('626,390 632,380 650,366 652,370 636,386'), '#2c8fd0', 0.8, 1.2);
  linie(c, P('628,384 638,374 648,366'), '#b9f2ff', 1.3, { a: 0.9 });
  linie(c, P('630,380 638,372'), '#0f2f6e', 1.4, { a: 0.8 });
  linie(c, P('626,391 640,379 652,370'), '#56b8e6', 1.6, { a: 0.8 });
  linie(c, P('627,388 629,378 631.6,368'), '#f7a9cc', 2.6, { bl: 0.6 });
  linie(c, P('628,366 630,352'), '#3f8fd8', 1, { a: 0.6 });
  // Glanzlichter und feine Kratzer
  linie(c, P('649.6,273 653.6,264'), '#f2fbff', 2, { bl: 0.2, a: 0.95 });
  linie(c, P('647.6,272 651.6,263'), '#154a8e', 1, { a: 0.7 });
  fleck(c, P('683,274 686,262 691,256 695,251 694,260 689,268'), '#8ff0f6', 0.95, 0.5);
  for (const s of ['692,232 716,207', '690,243 700,231', '702,246 716,225', '658,286 671,270', '660,276 664,270'])
    linie(c, P(s), '#6aa6ec', 0.9, { a: 0.75, strich: [5, 1.4, 2, 1] });
};
// ---------- Konsole mit Bedienplatte ----------
// u: ab Bild 8 dreht sich die Platte weg - linker Rand rueckt nach rechts, der Himmelsschein oben erlischt
export const konsole = (c, t = 0) => {
  const u = ss(0.2, 0.42, t);
  fleck(c, P('628,600 631,625 635,656 640,684 649,703 663,724 681,745 701,765 723,785 790,690 667,640'), '#4d5267', 1, 0.8);
  teil(c, 'konsoleOben', { rund: 0.05, n: 50, plus: 1 });
  teil(c, 'konsoleDunkel', { rund: 0.1, n: 50, plus: 1 });
  teil(c, 'konsoleHell', { rund: 0.1, n: 70, weich: 1 });
  // Lichtkante und dunkle Fuge oben rechts, weicher Uebergang in den Schatten
  linie(c, P('768,463 780,476 792,489 802,502 830,539 860,581 880,602'), '#a9acc4', 1.2, { rund: 0.2, a: 0.7 });
  linie(c, P('770,469 784,484 800,505 812,530'), '#262b44', 1.6, { rund: 0.2, a: 0.55 });
  linie(c, P('804,520 818,570 832,640 852,720 872,784 879,830'), '#3b4660', 8, { bl: 4, a: 0.5 });
  // Unterkante: dunkler Bug, links mit feiner Lichtkante
  fleck(c, P('694,756 716,780 745,808 762,823 786,834 830,843 880,850 880,832 820,816 770,796 730,770'), '#2f3548', 1, 1.2, 0.2);
  fleck(c, P('720,770 760,796 820,818 880,834 880,820 800,796 750,776'), '#3f465e', 0.7, 5);
  // Kante links braeunlich, daneben (ab Bild 8) der blaue Schlagschatten auf dem Lenkgehaeuse
  fleck(c, P('626,600 633,645 639,684 650,706 676,738 706,744 712,712 684,690 656,668 640,640'), '#6f636b', 0.8 * u, 2.4, 0.1);
  linie(c, P('633,640 635,660 639,684 648,703 662,724 680,745 700,765 722,786'), '#c9b6b0', 1.1, { rund: 0.3, a: 0.7 });
  linie(c, P('722,786 745,808 762,823 786,834'), '#8a7f8a', 0.9, { rund: 0.2, a: 0.5 });
  linie(c, P('734,780 764,802 804,824 878,842'), '#20283a', 8, { bl: 5, a: 0.6 });
  if (u > 0) fleck(c, P('627.6,520 627.8,600 631,620 638,637 651,655 676,680 704,702 716,690 690,560 660,520'), '#39413f', u, 1, 0.1);
  // Bedienplatte
  c.save();
  c.translate(724, 0);
  c.scale(1 - 0.055 * u, 1);
  c.translate(-724, 0);
  fleck(
    c,
    P('621,510 624,495 632,488 716,487 742,493 750,508 750,698 738,712 720,706 680,676 640,642 624,610'),
    '#161a28',
    0.45 * (1 - 0.7 * u),
    3,
    0.2,
  );
  teil(c, 'bedienplatte', { rund: 0.2, n: 60, plus: 1 });
  teil(c, 'konsoleRand', { rund: 0.2, n: 50 });
  // Oberkante: blauer Himmelsschein, links ausgebleicht
  linie(c, P('630,492.4 645,489.6 690,489.4 720,491 734,494'), '#3a72d0', 4, { a: 0.85, bl: 0.8 });
  linie(c, P('650,488.4 690,488 716,489'), '#3f8bee', 1.6, { a: 0.9 });
  linie(c, P('624,506 626,497 633,491 646,489'), '#b9c8d6', 1.4, { a: 0.8, bl: 0.4 });
  linie(c, P('640,496 680,496.6 712,497.4'), '#7f9ab4', 2.4, { a: 0.4 * (1 - u), bl: 1.6 });
  fleck(c, P('626,500 660,496 722,498 722,560 700,580 660,560 626,556'), '#27302f', 0.6 * u, 6);
  if (t < 0.12) linie(c, P('682,500.4 700,501 713,502.4'), '#cfd9e2', 1.8, { a: 0.8 * (1 - t / 0.12), bl: 0.4 });
  c.restore();
  // rechte Kante: tiefe Kehle, silberner Streif mit Glanzpunkt
  fleck(c, P('716,492 726,493 730,502 724,503 718,499'), '#10183c', 0.95, 0.8);
  linie(c, P('724,504 725,560 724,640 720,700'), '#161b28', 5, { bl: 2, a: 0.8 });
  linie(c, P('732,500 736,530 736,570 734,600'), '#7f8bb4', 4, { bl: 1.6, a: 0.65 });
  linie(c, P('732,503 734.6,520 735,546'), '#b9c2e0', 1.8, { bl: 0.8, a: 0.7 });
  fleck(c, P('729,499 734,500 735,505 731,505'), '#f4f7ff', 1, 0.5);
  linie(c, P('741,499 744,520 745,600 744,694'), '#0c1020', 1.8, { a: 0.85 });
  linie(c, P('668,663 690,682 712,698 722,703'), '#8a908c', 0.9, { rund: 0.1, a: 0.5 });
  linie(c, P('624,560 627,600 634,622 645,641'), '#6d7a74', 1, { a: 0.5 });
  // Tastenreihe: fuenf blaue Kappen mit weissem Glanz, darunter dunkle Schlitze mit cremefarbenen Lichtpunkten, darunter Ziffern
  fleck(c, P('633,512 688,520 688,537 633,530'), '#12150f', 0.9, 1.4, 0.05);
  const ZIFFERN = [
    '0,1 2,0 2.4,2 1,4 3,4.4|4.4,1 6,1.4 5,3 6.4,4.4',
    '0,0 1.6,1.4 0.8,3.6|3,2 4.6,1.4 4,4.6 6,4',
    '0.6,0 0,2.4 2.6,3.4|4,0.6 5.8,2 4.4,3.6 6,5',
    '0,1.6 2,0.4 2.6,3|4,1 5.8,0.8 5.4,3 4,4.6 6.2,5',
    '1.2,0 0,3 2.4,3.6|4.2,0 5.6,1.2|4,3.4 6,5',
  ];
  for (let i = 0; i < 5; i++) {
    const x = 633.6 + i * 10.4,
      y = 512 + i * 1.7,
      q = (t) => P(t).map(([a, b]) => [a + x, b + y]);
    fleck(c, q('0.2,1.6 2,0 8,0.4 9.8,2.4 9.6,8.6 6,8.8 0.4,6.4'), '#2037b4', 1, 0.5, 0.12);
    fleck(c, q('1.6,1.4 7,1.6 8,4 3,4.4'), '#3350d6', 0.75, 1, 0.1);
    linie(c, q('0.2,7 0.4,2 2,0 8,0.4'), '#4a9ccc', 0.8, { a: 0.8, rund: 0.2 });
    fleck(c, q('7,4 8.6,4.4 9.6,8 8,8.2'), '#ffffff', 1, 0.5, 0.2);
    linie(c, q('0.2,7 0.6,15.6'), '#c9bc92', 0.9, { a: 0.8 });
    fleck(c, q('2.4,9 4.8,9.4 4.8,13 2.2,12.4'), '#fff3d8', 1, 0.5, 0.2);
    fleck(c, q('5.2,12.2 7.6,12.8 7,14.6 5,14'), i % 2 ? '#e8c89a' : '#fff0dc', 0.9, 0.5, 0.2);
    if (i > 1) fleck(c, q('6,10 8,10.4 8,12 6.4,11.6'), '#6a3524', 0.8, 0.5);
    for (const z of ZIFFERN[i].split('|'))
      linie(
        c,
        q(z).map(([a, b]) => [a + 1.6, b + 18.4]),
        '#e4e8e0',
        1.3,
        { a: 0.85, bl: 0.25 },
      );
  }
  fleck(c, P('657,509 661,508.6 662,510.6 658,511'), '#cfd8c8', 0.9, 0.5);
  fleck(c, P('680,511 684,511 685,513.6 681,513'), '#e6ecd8', 0.9, 0.5);
  // Anzeige: dunkles Feld, verwaschenes AUTO, schmale 72
  fleck(c, P('644,553 664,554 680,560 692,570 692,612 668,612 652,602 645,594'), '#10181f', 0.85, 2.6, 0.15);
  fleck(c, P('655,560 662,561 662.6,567 655.6,566'), '#3f6ab8', 0.9, 0.7);
  for (const s of ['656,561.6 658,565.4', '658.4,561.6 658.6,565.6 660.4,565.4', '661.4,562.4 661.6,566'])
    linie(c, P(s), '#dce9ff', 0.9, { bl: 0.2 });
  for (const s of ['648,571.4 651.2,572.4 649.8,582.6', '652,573.8 654.4,574.4 653.8,578.6 652,583 655,584'])
    linie(c, P(s), '#ffffff', 1.5, { rund: 0.2, bl: 0.2 });
  fleck(c, P('654.6,593.4 658,591.4 658,596.4'), '#f0f2f0', 0.9, 0.5, 0);
  for (const s of ['690,628 692.6,630', '693,632 696,636', '636,597 638,599']) linie(c, P(s), '#d6dcd2', 1.7, { a: 0.85, bl: 0.3 });
  fleck(c, P('718,692 721,689 723,692 721,696'), '#e6e8ea', 0.85, 0.8);
};
// Drehknopf: Stirnflaeche (Ellipse) links, Mantel mit Himmelblau, gleissendem Band und dunkler Unterseite
const drehknopf = (c, [fx, fy], [rx, ry], l, dy, hell, glut) => {
  const st = (s = 1) => Array.from({ length: 16 }, (_, i) => [fx + Math.cos((i / 16) * 6.283) * rx * s, fy + Math.sin((i / 16) * 6.283) * ry * s]),
    K = [
      [fx, fy - ry],
      [fx + l * 0.9, fy - ry + dy],
      [fx + l, fy - ry * 0.5 + dy],
      [fx + l, fy + ry * 0.6 + dy],
      [fx + l * 0.93, fy + ry + dy],
      [fx, fy + ry],
    ];
  fleck(
    c,
    K.map(([x, y]) => [x + 1, y + 2]),
    '#0a0d10',
    0.5,
    3,
    0.1,
  );
  const g = c.createLinearGradient(0, fy - ry, 0, fy + ry);
  for (const [q, col] of [
    [0, '#3f66b8'],
    [0.05, hell > 0.5 ? '#6a72d0' : '#1f49c4'],
    [0.15, hell > 0.5 ? '#7c80dc' : '#2b52d6'],
    [0.21, '#b4c0ee'],
    [0.27, '#fbfbff'],
    [0.42, '#ffffff'],
    [0.5, hell > 0.5 ? '#f4f2fa' : '#c3cfe6'],
    [0.57, '#8397b4'],
    [0.61, '#3c4a50'],
    [0.76, '#1f2e30'],
    [0.95, '#182424'],
    [1, '#8a8a74'],
  ])
    g.addColorStop(q, col);
  c.save();
  kurve(c, K, true, 0.1);
  c.clip();
  c.transform(1, dy / l, 0, 1, 0, (-fx * dy) / l);
  c.fillStyle = g;
  c.fillRect(fx - 2, fy - ry - 4, l + 6, ry * 2 + 8);
  // schraeger Schimmer und dunkles rechtes Ende
  fleck(
    c,
    [
      [fx + l * 0.35, fy - ry * 0.45],
      [fx + l * 0.7, fy - ry * 0.5],
      [fx + l * 0.95, fy],
      [fx + l * 0.6, fy + ry * 0.06],
    ],
    '#a9b9dc',
    0.45 * (1 - hell),
    1.2,
    0.1,
  );
  linie(
    c,
    [
      [fx + l, fy - ry],
      [fx + l + 0.4, fy],
      [fx + l, fy + ry],
    ],
    '#1a2440',
    2,
    { a: 0.6, bl: 0.8 },
  );
  c.restore();
  // Bilder 0 bis 8: das Band ist ueberstrahlt
  if (hell > 0)
    fleck(
      c,
      [
        [fx + rx * 0.5, fy - ry * 0.55],
        [fx + l - 1, fy - ry * 0.5 + dy],
        [fx + l + 1, fy + dy],
        [fx + rx * 0.5, fy + ry * 0.05],
      ],
      '#fdfcff',
      0.75 * hell,
      2.6,
      0.1,
    );
  const f = c.createLinearGradient(fx, fy - ry, fx, fy + ry);
  f.addColorStop(0, '#5c6f7c');
  f.addColorStop(0.45, '#69747a');
  f.addColorStop(1, glut ? '#b9ac98' : '#5a6266');
  fleck(c, st(), f, 1, 0.6);
  linie(c, st(0.97).slice(0, 9), '#23282a', 0.9, { a: 0.5 });
  linie(c, st(0.97).slice(5, 13), '#a7aeaa', 0.8, { a: 0.5 });
};
// Anfangs sind die blanken Knoepfe ueberstrahlt (Bilder 0 bis 8)
const blank = (t) => 1 - ss(0.12, 0.34, t);
export const knopf1 = (c, t) => {
  drehknopf(c, [lerp(622, 619.5, ss(0.12, 0.4, t)), 570], [lerp(1.4, 3.6, ss(0.1, 1, t)), 20], 22.5, 1.6, blank(t));
  linie(c, P('612,584.6 626,586.6 638,588.6'), '#e8c65a', 1.4, { a: 1 - ss(0.2, 0.45, t) });
  linie(c, P('614,585 624,586.2'), '#fff6cc', 0.8, { a: 1 - ss(0.2, 0.45, t) });
};
export const knopf2 = (c, t) => {
  const r = lerp(1.2, 8.6, ss(0, 0.5, t)),
    u = ss(0.08, 0.42, t);
  drehknopf(c, [lerp(671.5, 668, u), 596.5], [r, 25], lerp(29.5, 29, u), 2.4, blank(t), t > 0.5);
  linie(c, P('672,622.6 686,624.4 698,626'), '#a8aeaa', 0.9, { a: 0.6 * (1 - 0.6 * u) });
};
