// Dales Auto (Szene A): Konsole rechts mit Bedienplatte, Drehknoepfen und dem Bildschirm ueber dem Armaturenbrett.
import { lerp, ss } from './engine.js';
import { fleck, linie, kurve } from './mal.js';
import { T2 as T } from './innenflaechen.js';
import { P, teil, drin } from './innenoben.js';

export const tafel = (c) => {
  // schwarzer Rahmen und Fuss, davor das blaue Glas
  fleck(
    c,
    P('624,396 628,388 662,350 690,326 700,316 716,240 730,200 810,180 810,310 716,330 690,349 660,370 640,388 630,398'),
    '#10141a',
    1,
    0.6,
    0.05,
  );
  fleck(c, P('716,244 730,220 730,300 716,322 704,330 701,312 710,282'), '#19203a', 0.9, 2.4);
  fleck(c, P('698,318 714,308 712,326 694,342 682,344'), '#0c0a0c', 0.95, 2);
  linie(c, P('634,395 664,369 690,351 716,332'), '#5a6a90', 1.6, { a: 0.7, bl: 0.6, rund: 0.1 });
  teil(c, 'tafelglas', { rund: 0.12, n: 60 });
  drin(
    c,
    T.tafelglas.p,
    () => {
      linie(c, P('627,392 629,360 640,300 648,268 662,240 695,184 760,68'), '#3f97ea', 9, { a: 0.75, bl: 2, rund: 0.1 });
      fleck(c, P('654,268 700,190 760,68 768,80 712,190 664,280'), '#2350b8', 0.5, 5);
      fleck(c, P('690,250 706,230 706,300 684,330 676,300'), '#1a4ab4', 0.45, 6);
      linie(c, P('712,176 700,220 680,280 660,330'), '#1a4fb4', 6, { a: 0.35, bl: 3 });
    },
    0.12,
  );
  // rahmenlose Kante unten: gruenschwarzer Streif
  linie(c, P('644,374 664,355.6 684,339 697,326 706,300 714,264'), '#2a3034', 2, { a: 0.8, rund: 0.1, bl: 0.6 });
  // Kennlinie: schmaler heller Zug, zwei Knicke
  const zug = P('712,176 704.6,196 697.6,213 690,234 682,254 676,271 671,287 663,301 655,315 648.4,328 646,340 643,352');
  linie(c, zug, '#2468d0', 2.6, { a: 0.6, bl: 0.9, rund: 0.2 });
  linie(c, zug, '#9fe6f4', 1.25, { rund: 0.2 });
  linie(c, zug.slice(0, 7), '#e0fbff', 0.6, { rund: 0.2 });
  linie(c, P('644.6,355 643.6,362 636,367.6 630,373'), '#dff0f8', 1.9, { rund: 0.2, bl: 0.3 });
  // untere Ecke: helle, versetzte Bahnen, rosa Spiegelkante
  linie(c, P('641,368 634,374 629,381'), '#c8e2f6', 1.5, { a: 0.85, bl: 0.4 });
  linie(c, P('648,367 638,376 628,386 624,392'), '#62b6e6', 1.7, { a: 0.9, bl: 0.4 });
  linie(c, P('644,374 632,384 624,393'), '#1c3c70', 1.6, { a: 0.8, bl: 0.4 });
  linie(c, P('631.6,364 628,376 625.6,387'), '#eeb4cc', 2.2, { bl: 0.7 });
  linie(c, P('624,396 632,390 642,380'), '#7c8aa8', 1.2, { a: 0.6, bl: 0.6 });
  // Glanzlichter und feine Kratzer
  linie(c, P('649,273 652.6,264.6'), '#d6ecfb', 1.8, { bl: 0.5, a: 0.9 });
  fleck(c, P('684,274 686.6,263 691,257 694.6,251.6 693.6,260 689,267'), '#8fd6f0', 0.9, 0.8);
  for (const s of ['690,244 716,208', '701,250 716,230', '642,308 674,266', '686,262 690,246']) linie(c, P(s), '#5a92e0', 1, { a: 0.55, bl: 0.4 });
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
  fleck(c, P('720,770 760,796 820,818 880,834 880,820 800,796 750,776'), '#4a4c66', 0.6, 6);
  // Kante links braeunlich, daneben (ab Bild 8) der blaue Schlagschatten auf dem Lenkgehaeuse
  fleck(c, P('626,600 633,645 639,684 650,706 676,738 706,744 712,712 684,690 656,668 640,640'), '#6a5f68', 0.8 * u, 7, 0.1);
  linie(c, P('633,640 635,660 639,684 648,703 662,724 680,745 700,765 722,786'), '#a8949a', 1.4, { rund: 0.3, a: 0.4, bl: 0.6 });
  linie(c, P('722,786 745,808 762,823 786,834'), '#8a7f8a', 0.9, { rund: 0.2, a: 0.25, bl: 0.4 });
  linie(c, P('734,780 764,802 804,824 878,842'), '#2c3348', 7, { bl: 5, a: 0.25 });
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
  linie(c, P('629.6,604 634,622 644,641 660,657 684,679.6 704,697 717,705.6'), '#363c3c', 8, { a: 0.85 * u, bl: 1.6 });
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
  linie(c, P('732,500 736,530 736,570 734,600'), '#6a7098', 4, { bl: 1.8, a: 0.5 });
  linie(c, P('732,503 734.6,520 735,546'), '#a4add0', 1.6, { bl: 0.9, a: 0.4 });
  fleck(c, P('729,499 734,500 735,505 731,505'), '#f4f7ff', 1, 0.5);
  linie(c, P('741,499 744,520 745,600 744,694'), '#0c1020', 1.8, { a: 0.85 });
  linie(c, P('668,663 690,682 712,698 722,703'), '#6f7674', 1, { rund: 0.1, a: 0.3, bl: 0.5 });
  linie(c, P('624,560 627,600 634,622 645,641'), '#5a6662', 1, { a: 0.3, bl: 0.5 });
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
        q(z).map(([a, b]) => [a * 0.85 + x * 0.15 + 2, b * 0.85 + (y + 21) * 0.15 + 15.4]),
        '#ccd0c8',
        1.1,
        { a: 0.8, bl: 0.3 },
      );
  }
  fleck(c, P('657,509 661,508.6 662,510.6 658,511'), '#cfd8c8', 0.9, 0.5);
  fleck(c, P('680,511 684,511 685,513.6 681,513'), '#e6ecd8', 0.9, 0.5);
  // Anzeige: dunkles Feld, verwaschenes AUTO, schmale 72
  fleck(c, P('643,553 664,554 680,560 688,570 682,600 664,604 652,601 645,594'), '#161f20', 0.85, 2.2, 0.15);
  fleck(c, P('655,560 662,561 662.6,567 655.6,566'), '#3f6ab8', 0.9, 0.7);
  for (const s of ['656,561.6 658,565.4', '658.4,561.6 658.6,565.6 660.4,565.4', '661.4,562.4 661.6,566'])
    linie(c, P(s), '#dce9ff', 0.9, { bl: 0.2 });
  for (const s of ['648,571.4 650.6,572.6 649.4,582', '651.4,573.6 653.4,574.6 653,578.6 651.4,583 654,584'])
    linie(c, P(s), '#eef0ee', 1.4, { rund: 0.2, bl: 0.2 });
  fleck(c, P('654.6,593.4 658,591.4 658,596.4'), '#f0f2f0', 0.9, 0.5, 0);
  for (const s of ['690,634 692.4,636.4', '692.6,637 696,640.6', '635,595.6 636.4,599']) linie(c, P(s), '#9aa29c', 1.7, { a: 0.75, bl: 0.6 });
  fleck(c, P('716,696 719,693 721.6,697 718.6,701'), '#b4b9bc', 0.75, 1.2);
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
    [0, '#5f6f86'],
    [0.045, hell > 0.5 ? '#6a72d0' : '#4a64b4'],
    [0.1, hell > 0.5 ? '#7478d8' : '#2f55d8'],
    [0.165, hell > 0.5 ? '#7c80dc' : '#3b5fe0'],
    [0.215, '#aab6ee'],
    [0.255, '#f4f5ff'],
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
    0.12 * (1 - hell),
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
  f.addColorStop(0, '#3c4450');
  f.addColorStop(0.45, '#595c62');
  f.addColorStop(1, glut ? '#8d8a80' : '#54534f');
  fleck(c, st(), f, 1, 1.4);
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
  drehknopf(c, [lerp(671.5, 668, u), 596.5], [r, 25], lerp(29.5, 30.5, u), lerp(2.4, 5.6, u), blank(t), t > 0.5);
  linie(c, P('672,622.6 686,624.4 698,626'), '#a8aeaa', 0.9, { a: 0.6 * (1 - 0.6 * u) });
  // zum Schluss steht die Stirnflaeche gegen die Sonne und wird cremeweiss
  const sonne = ss(0.93, 1.05, t);
  if (sonne > 0)
    fleck(
      c,
      Array.from({ length: 14 }, (_, i) => [668 + 7.4 * Math.cos(i * 0.4488), 596.5 + 23.5 * Math.sin(i * 0.4488)]),
      '#f2ead2',
      0.92 * sonne,
      1.6,
      0.2,
    );
};
