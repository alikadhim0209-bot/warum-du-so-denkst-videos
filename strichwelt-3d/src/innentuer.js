// Dales Auto (Szene A): Fahrertuer mit Fensterkante, Chromleisten, rotem Polster, Griffen und Sonnenflecken.
import { lerp, ss } from './engine.js';
import { fleck, linie, flaeche } from './mal.js';
import { T } from './innenmasse.js';
import { T2 } from './innenflaechen.js';
import { P, teil, drin, korn } from './innenoben.js';

const verschoben = (p, d, e = 0) => p.map(([x, y]) => [x + e, y + d]);
export const tuer = (c) => {
  fleck(c, P('60,420 560,480 720,520 720,840 60,790'), '#6a5047', 1, 0, 0);
  teil(c, 'tuerOben', { rund: 0.05, n: 70, plus: 1 });
  teil(c, 'tuerFlaeche', { rund: 0.05, n: 80, plus: 2 });
  teil(c, 'tuerSockel', { rund: 0.05, n: 60, plus: 1 });
  // zwei graue Stufen unter dem Fenster, dazwischen die dunkle Fuge
  fleck(c, P('458,475 500,478 560,483 560,493 500,489 466,486'), '#6c636c', 0.95, 0.8, 0.05);
  fleck(c, P('462,487 500,490 560,494 560,503 500,499 464,496'), '#393543', 0.9, 1, 0.05);
  fleck(c, P('459,497 500,500 530,503 526,514 500,511 464,508'), '#665d66', 0.95, 0.8, 0.05);
  linie(c, P('460,476 500,479 540,482.4'), '#8d848c', 0.9, { a: 0.6 });
  fleck(c, P('300,494 380,503 440,508 520,514 520,524 440,516 380,511 300,502'), '#4a372c', 0.5, 3);
  // Fensterdichtung und Chromkante: hartes Weiss zwischen zwei schwarzen Linien
  const f = P('60,400.6 200,424.6 262,438 320,450 380,457.6 422,462.6 460,466.2 560,475');
  linie(c, verschoben(f, 6.4), '#07070b', 6, { rund: 0.2 });
  linie(c, verschoben(f, 1.6), '#ffffff', 2.1, { rund: 0.2 });
  linie(c, verschoben(f, 2.9), '#a9a08a', 0.7, { rund: 0.2, a: 0.8, strich: [7, 2, 3, 4] });
  linie(c, verschoben(f, -0.4), '#0c0f14', 1.6, { rund: 0.2 });
  linie(c, verschoben(f, 9.4), '#6a6272', 0.7, { rund: 0.2, a: 0.4, strich: [18, 7, 6, 9] });
  // rotes Polster, links dunkler im Schatten, rechts grell
  teil(c, 'tuerRotL', { rund: 0.03, n: 40, plus: 1 });
  teil(c, 'tuerRotN', { rund: 0.06, n: 50 });
  drin(
    c,
    T2.tuerRotN.p,
    () => {
      fleck(c, P('430,536 480,536 520,560 500,570 460,552'), '#f0386a', 0.5, 6);
      fleck(c, P('520,552 556,556 552,590 520,578'), '#f02a1c', 0.45, 7);
      fleck(c, P('480,536 560,544 560,552 500,544'), '#c81c34', 0.35, 3);
    },
    0.06,
  );
  linie(c, P('532,586 553,592.5'), '#ffd3cb', 1.4, { a: 0.75, strich: [5, 1.5] });
  linie(c, P('262,509 306,513.6 372,522 432,528.6 480,534.4 520,538.6 546,543.6'), '#ff9fae', 1.5, { a: 0.85, strich: [3.4, 1.5, 1.6, 1.2] });
  linie(c, P('262,511 306,515.6 372,524 432,530.6 480,536.4 520,540.6'), '#8a1430', 1, { a: 0.6, strich: [2, 2.4] });
  // Doppelleiste: oben schmal und weiss, unten goldweiss, dazwischen eine schwarze Linie
  const l = P('60,469 200,490 262,499.4 320,506.4 380,513 436,518.4 480,523.4 520,528');
  linie(c, verschoben(l, 1.6), '#2a1a10', 6.8, { rund: 0.1, a: 0.9 });
  linie(c, l, '#fff8e6', 1.9, { rund: 0.1 });
  linie(c, verschoben(l, 4), '#f8dc94', 2.7, { rund: 0.1 });
  linie(c, verschoben(l, 3.6), '#ffffff', 1.3, { rund: 0.1, strich: [34, 5, 12, 3] });
  // rechts laufen beide zu einer ueberstrahlten Spitze zusammen
  fleck(c, P('480,530 520,529 534,534 548,544.6 530,538 510,534.6 490,532.6'), '#f6dc9e', 0.85, 0.8, 0.1);
  linie(c, P('500,526.6 520,529 532,533.6'), '#ffffff', 1.4, { bl: 0.4 });
  linie(c, P('498,530 516,532.4 530,536'), '#8a6424', 0.9, { a: 0.8 });
  linie(c, P('500,533 518,535 532,539'), '#fff4d0', 1, { bl: 0.3 });
  linie(c, P('524,529 538,536 550,545'), '#c99a4a', 1, { a: 0.8, bl: 0.3 });
  // graue Stirnseite mit dem Chromriegel
  fleck(c, P('556,545.6 566,546 580,549 580,560 574,574 570,586 554,589 556,566'), '#8f8883', 1, 0.6, 0.05);
  fleck(c, P('557,546 562,546.4 559.6,570 556,588.4 554,588.6 556,566'), '#a8a5a0', 0.9, 0.8, 0.05);
  linie(c, P('556.6,545 556,566 553.6,589'), '#5e1c24', 0.9, { a: 0.7 });
  fleck(c, P('562,556 572,554 582,557 582,574 566,574 561,568'), '#4a3a30', 0.9, 1, 0.2);
  fleck(c, P('565,566 574,564 582,566 580,573 567,573'), '#a88c68', 0.75, 1, 0.2);
  linie(c, P('563,560.4 584,562.4 612,566'), '#15161e', 6, { kappe: 'butt' });
  linie(c, P('564,559.4 584,561.4 610,565'), '#ffffff', 2.6, { bl: 0.2 });
  linie(c, P('570,562.4 588,564 604,566'), '#5a6fb0', 1.1, { a: 0.9 });
  linie(c, P('562,557 564,564 563,570'), '#e6dccb', 1.1, { a: 0.9 });
  linie(c, P('606,563 610,568'), '#dfe6f4', 1.2, { a: 0.9 });
  // Armlehne: brauner Wulst, rechts von der Sonne getroffen
  fleck(c, P('330,592 372,597 400,599.6 436,601 456,608 470,617 456,619 430,614 400,612.6 360,609 330,606'), '#8d6a4e', 0.85, 1.6, 0.15);
  fleck(c, P('380,601 420,603 446,606 458,611 440,612 400,608'), '#b08a62', 0.7, 2, 0.15);
  linie(c, P('428,606.4 444,608.6 456,611.6'), '#ffe9b8', 1.6, { a: 0.9, bl: 0.7 });
  linie(c, P('404,603.4 418,604.6'), '#e6c496', 1, { a: 0.6, bl: 0.6, strich: [3, 4] });
  linie(c, P('330,607 360,610 400,613.6 430,616.6 446,618.6'), '#5a4034', 1.6, { a: 0.7, bl: 0.4 });
  // Griffmulde: schwarzbraunes Loch, Sonnenblitz auf dem Griff
  fleck(c, P('427,617 446,618 462,620 470,624 469,630 462,632 444,630.6 433,627 429,622'), '#2b1c16', 1, 0.6, 0.15);
  fleck(c, P('434,619.6 450,620.6 448,626 440,625.6 436,623'), '#5f4632', 0.6, 1.4);
  fleck(c, P('446,628 462,629 467,626 466,630 450,631'), '#8a6034', 0.8, 0.8);
  fleck(c, P('452,621.4 460,622 460.6,624.6 453,624.4'), '#ffe8b8', 0.95, 0.9);
  linie(c, P('428,616.6 446,617.6 462,619.6 470,624'), '#1a0f0c', 1.4, { a: 0.8 });
  linie(c, P('434,630 448,632.6 462,633.6'), '#a98a78', 0.9, { a: 0.5 });
  linie(c, P('330,634 360,637 382,640 410,644.6 440,648 456,648.4 462,642 467,632'), '#4c362f', 1.1, { a: 0.85, rund: 0.15 });
  linie(c, P('360,639 382,642 410,646.6 440,650 456,650.2'), '#a08474', 0.7, { a: 0.35 });
  // Sonne auf der Tuer ueber der Zuziehmulde
  flaeche(c, T2.tuerFleck2, { rund: 0.05, weich: 0.6 });
  // Bogen oben mit Bronzeflaeche darunter
  fleck(c, P('478,674 486,667.6 498,665 510,667 520,672 532,679 520,677 500,675 486,676'), '#8f6a36', 0.95, 0.7, 0.2);
  fleck(c, P('510,667 522,672 534,680 524,677.6'), '#5a4030', 0.7, 0.7);
  linie(c, P('466,678 473,671 483,665.6 497,663.6 508,665'), '#1d1210', 2.6);
  linie(c, P('466,676 473,669 482,663.6 496,661.4 506,662.6 514,665.6'), '#fbeee2', 1.5);
  linie(c, P('466,677 470,673'), '#4a3f7a', 1.6, { a: 0.8 });
  linie(c, P('510,664.6 520,670 530,680'), '#33221d', 1.3, { a: 0.7 });
  korn(c, P('330,560 420,595 470,640 560,700 700,720 700,800 480,770 330,750'), 420, {
    hell: '#a88f84',
    dunkel: '#4c3630',
    a: 0.12,
    w: 0.7,
    l: 1.6,
    dir: [0.9, 0.2],
    sd: 8,
  });
  // Zierlinie ueber der Fussleiste, Fuge rechts
  const saum = c.createLinearGradient(330, 0, 690, 0);
  for (const [q, col] of [
    [0, '#c23a68'],
    [0.35, '#a83a5e'],
    [0.65, '#9a3c62'],
    [1, '#7c4568'],
  ])
    saum.addColorStop(q, col);
  linie(c, P('330,750 380,757 420,763.4 480,774.4 560,788.6 640,807 700,820'), saum, 2.6, { rund: 0.1, a: 0.6, bl: 1 });
  linie(c, P('330,750 380,757 420,763.4 480,774.4 560,788.6 640,807 700,820'), saum, 1.3, { rund: 0.1, a: 0.5, bl: 0.4, strich: [60, 1.5, 22, 1] });
  linie(c, P('330,753 380,760 420,766 480,777 560,791 640,810'), '#7a4a56', 2.6, { rund: 0.1, a: 0.4, bl: 1 });
  linie(c, P('648,748 645,785 641,812'), '#3a2622', 1.3, { rund: 0 });
  flaeche(c, T.tuerkeil, { rund: 0 });
};
// untere Kante des roten Polsters hinter dem Lenkrad: rutscht beim Bremsen nach oben
export const tuersaum = (c, t) => {
  const d = lerp(15, 0, ss(0.25, 0.55, t));
  fleck(
    c,
    P('240,526 300,530 345,533 385,528 392,520 392,530 372,536 345,541.5 320,542.6 280,541 240,534').map(([x, y], i) => [x, i > 4 ? y + d : y]),
    '#8a1a3c',
    1,
    0.6,
    0.05,
  );
  linie(c, verschoben(P('240,536 280,541 320,542.6 345,541.5 372,536'), d), '#f7cfd4', 1.3, { a: 0.9 });
  linie(c, verschoben(P('280,543 320,544.6 345,543.5'), d), '#4a0a1e', 1, { a: 0.6 });
};
// Sonnenfleck unten auf der Tuer wandert mit der Drehung des Wagens; darueber der untere Bogen der Mulde
export const tuerlicht = (c) => {
  flaeche(c, T2.tuerFleck, { rund: 0.03, weich: 0.5 });
  linie(c, P('488,740 520,744 548,745'), '#a88f86', 1, { a: 0.5 });
};
export const tuerbogen = (c) => {
  fleck(c, P('467,727 478,730 494,733.6 512,737 520,738 506,741 492,739.6 478,734'), '#3b2413', 1, 0.6);
  fleck(c, P('474,730 486,733 494,736 484,736'), '#8f6a36', 0.7, 0.8);
  linie(c, P('466.6,726 474,733.6 484,738.8 497,741.4 509,740 519.6,736'), '#160c0b', 1.8);
  linie(c, P('466.4,724.6 474,732.2 484,737.4 497,740 509,738.6 518.6,734.8'), '#f3e2d2', 1, { a: 0.9 });
};
export const tuerfuss = (c) => {
  // schwarzer Schattenspalt unter der Fussleiste
  const p = P('228,752 330,771 430,792 480,802 540,814.6 580,823.6 622,833.6 607,842 575,836 540,829.6 480,816 430,805 330,785 228,764');
  fleck(c, p, '#1e1722', 1, 0.7, 0.03);
  fleck(c, P('520,816 580,827 620,834 606,841 575,835 520,824'), '#120e18', 0.6, 2.4, 0.03);
  linie(c, P('330,771 430,792 480,802 540,814.6 580,823.6 622,833.6'), '#4a3a44', 0.8, { a: 0.7 });
};
// Stirnwand des Fussraums hinter den Pedalen: rosabraune Flaeche, heller Sonnenkeil, Stufe mit Goldkante
export const fusswand = (c) => {
  fleck(c, P('560,862 576,864 582,880 589,908 580,908 566,884'), '#453530', 1, 1.2, 0.03);
  const wand = P('480,815 540,829 607,842 592,853 579,862 577,868 540,861.6 500,852 480,848');
  const g = c.createLinearGradient(486, 0, 606, 0);
  for (const [q, col] of [
    [0, '#554648'],
    [0.2, '#64555a'],
    [0.6, '#594a50'],
    [1, '#5b4144'],
  ])
    g.addColorStop(q, col);
  fleck(c, wand, g, 1, 0.7, 0.03);
  drin(
    c,
    wand,
    () => {
      fleck(c, P('490,822 502,826 504,850 490,848'), '#77686a', 0.6, 2, 0.05);
      fleck(c, P('503,831 512,834 524,843 536,853 552,862 530,860 502,852'), '#8e807e', 0.9, 0.9, 0.05);
      fleck(c, P('564,836 606,843 580,862 560,856'), '#5f4246', 0.5, 4);
    },
    0.03,
  );
  linie(c, P('561,853.4 566,858 572,861.4'), '#b19ea0', 2.4, { a: 0.9, bl: 0.5 });
  // Stufe
  fleck(c, P('484,849 500,852 540,861.4 577,867.6 580,874 566,872 540,868 500,860 484,857'), '#372a27', 1, 0.9, 0.05);
  linie(c, P('540,861.6 577,867.8 582,882 589,908'), '#1d1213', 1.5, { a: 0.75, rund: 0.05, bl: 0.4 });
  linie(c, P('488,862.4 510,867.4 530,871 550,875.4 563,881'), '#1a100e', 2, { a: 0.7 });
  linie(c, P('488,861.4 510,866.4 530,870 550,874.4 562,879.4'), '#d6bda4', 1.1, { a: 0.9 });
  // Sonnenfleck auf der Tunnelkante
  fleck(c, P('579,869 586,876 596,883 622,881 620,888 609,893 613,905 598,908 590,908 584,888'), '#9d8180', 0.75, 1.6, 0.05);
};
// blaue Lueftungslamellen in der Tuer, halb hinter der Lenksaeule
export const tuerluft = (c) => {
  fleck(c, P('383,590 392,584 440,585 450,590 450,596 420,596 394,593'), '#18214e', 1, 0.6);
  linie(c, P('385,591 410,593.6 446,595.4'), '#3f63b4', 1.3, { bl: 0.3 });
  linie(c, P('390,586 420,584.6 444,586'), '#5a7ac0', 0.9, { a: 0.7 });
  for (const p of ['388,590 396,585', '400,591 408,585.6', '414,592 419,587', '425,590 440,587']) linie(c, P(p), '#dbe6ff', 1.7, { a: 0.9, bl: 0.4 });
  linie(c, P('396,589 406,590.6'), '#0b0e22', 1.6, { a: 0.8 });
  linie(c, P('410,590 424,592'), '#0b0e22', 1.6, { a: 0.8 });
};
// Unterkante der Tuer vor dem Mitteltunnel: nur bis zum Bremsen zu sehen (Malkoordinaten des Tunnels)
export const tuerschwelle = (c) => {
  // rechtes Ende der Fussleiste vor dem Mitteltunnel: Verkleidung, violetter Sockel, schraege Fuge, dahinter Schatten
  const v = c.createLinearGradient(588, 0, 612, 0);
  v.addColorStop(0, 'rgba(106,83,80,0)');
  v.addColorStop(1, '#6a5350');
  fleck(c, P('586,752 648,762 643,808 582,796'), v, 1, 1.6, 0.03);
  const g = c.createLinearGradient(566, 0, 648, 0);
  g.addColorStop(0, 'rgba(114,94,104,0)');
  g.addColorStop(0.3, '#725e69');
  g.addColorStop(0.72, '#70596a');
  g.addColorStop(0.9, 'rgba(112,86,96,.7)');
  g.addColorStop(1, 'rgba(110,78,84,.2)');
  fleck(c, P('566,790 641,805 640,822 624,833 622,833.4 580,823.4 566,820'), g, 1, 2.2, 0.05);
  fleck(c, P('560,819.4 580,823.4 622,833.2 608,842 575,836 560,833'), '#19121c', 1, 0.8, 0.02);
  linie(c, P('575,791.6 610,799 641,806'), '#8a4468', 2.4, { a: 0.5, bl: 1.4 });
  const d = c.createLinearGradient(0, 735, 0, 818);
  d.addColorStop(0, '#5e4540');
  d.addColorStop(0.5, '#573d3b');
  d.addColorStop(1, '#4a3133');
  fleck(c, P('649,726 694,726 694,786 664,801 641,818 644.6,780'), d, 1, 0.8, 0.02);
  linie(c, P('648.4,738 645,775 641,818'), '#2a191b', 1.4, { a: 0.9, bl: 0.4 });
};
