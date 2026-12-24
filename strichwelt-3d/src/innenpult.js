// Dales Auto (Szene A): Instrumententafel mit Haube, Uhren und Zeigern.
import { rng, lerp, ss } from './engine.js';
import { fleck, linie } from './mal.js';
import { T2 as T } from './innenflaechen.js';
import { P, teil, drin } from './innenoben.js';

// Abstand auf einem geschlossenen Umriss: Punkt bei Anteil w (0..1), um den Faktor r zur Mitte m gezogen
const rund = (p, m) => {
  const N = 72,
    q = [];
  for (let i = 0; i < N; i++) {
    // Strahl von der Mitte: Schnitt mit dem Umriss
    const w = (i / N) * Math.PI * 2,
      d = [Math.cos(w), Math.sin(w)];
    let best = 0;
    for (let k = 0; k < p.length; k++) {
      const a = p[k],
        b = p[(k + 1) % p.length],
        e = [b[0] - a[0], b[1] - a[1]],
        n = d[0] * e[1] - d[1] * e[0];
      if (Math.abs(n) < 1e-6) continue;
      const u = ((a[0] - m[0]) * e[1] - (a[1] - m[1]) * e[0]) / n,
        v = ((a[0] - m[0]) * d[1] - (a[1] - m[1]) * d[0]) / n;
      if (u > 0 && v >= 0 && v <= 1) best = Math.max(best, u);
    }
    q.push([d[0] * best, d[1] * best]);
  }
  // zweimal glaetten, damit der Ring rund wird
  for (let z = 0; z < 3; z++) q.splice(0, N, ...q.map((a, i) => [0, 1].map((k) => (q[(i + N - 1) % N][k] + 2 * a[k] + q[(i + 1) % N][k]) / 4)));
  return (w, r = 1) => {
    const u = ((((w / 360) * N) % N) + N) % N,
      i = Math.floor(u),
      v = u - i;
    return [0, 1].map((k) => m[k] + r * (q[i][k] * (1 - v) + q[(i + 1) % N][k] * v));
  };
};
// Uhr: schwarzes Glas mit Rotglut, weisse Striche und verwaschene Ziffern, Leuchtring, Lichtblitze. Winkel in Grad, 0 = rechts, 90 = unten
const uhr = (c, umriss, m, { striche, zahlen, blau, blitze, sd, glut }) => {
  const R = rng(sd),
    r = rund(umriss, m),
    bogen = (a, b, k = 1, n = 24) => Array.from({ length: n + 1 }, (_, i) => r(a + ((b - a) * i) / n, k)),
    voll = (k) => bogen(0, 355, k, 60);
  fleck(c, voll(1.03), '#07070c', 1, 0.6);
  drin(
    c,
    voll(0.97),
    () => {
      fleck(c, voll(1), '#0d0a0e', 1);
      for (const [p, col, a, b] of glut) fleck(c, P(p), col, a, b);
      // koerniges Glimmen
      for (let i = 0; i < 26; i++) {
        const q = r(R() * 360, 0.15 + R() * 0.6);
        fleck(
          c,
          [
            [q[0] - 1.6, q[1]],
            [q[0], q[1] - 1.6],
            [q[0] + 1.8, q[1] + 0.4],
            [q[0], q[1] + 1.4],
          ],
          ['#8a2c22', '#5c2a5e', '#a04a2c', '#3c2f6a'][(R() * 4) | 0],
          0.5,
          0.7,
        );
      }
    },
    0.5,
  );
  // Teilstriche, kurz und kraeftig, leicht unregelmaessig
  const [a0, a1, n] = striche;
  for (let i = 0; i < n; i++) {
    const w = a0 + ((a1 - a0) * i) / (n - 1),
      g = i % 2 === 0;
    linie(c, [r(w, 0.91), r(w + (R() - 0.5) * 3, g ? 0.77 : 0.83)], g ? '#fffaf4' : '#cfc3c8', g ? 1.7 : 1, { kappe: 'butt', a: 0.75 + R() * 0.25 });
  }
  for (let i = 0; i < n / 1.6; i++) {
    const w = a0 + ((a1 - a0) * (i + R() * 0.4)) / (n / 1.6);
    linie(c, [r(w, 0.5 + R() * 0.05), r(w, 0.41)], '#efe4e6', 0.9, { kappe: 'butt', a: 0.45 + R() * 0.4 });
  }
  c.save();
  c.fillStyle = '#fffdf8';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.filter = 'blur(0.35px)';
  for (const [s, x, y, g] of zahlen) {
    c.save();
    c.transform(0.95, -0.2, -0.3, 1, x, y);
    c.font = `900 ${g * 0.86}px "Libre Franklin"`;
    c.fillText(s, 0, 0);
    c.lineWidth = 0.5;
    c.strokeStyle = '#fffdf8';
    c.strokeText(s, 0, 0);
    c.restore();
  }
  c.restore();
  // Ring: braungrauer Chrom, rechts oben und links unten breit blau hinterleuchtet
  linie(c, voll(1), '#1c1a26', 2.4, { zu: true, bl: 0.4 });
  linie(c, voll(0.975), '#a09aa8', 1.2, { zu: true, a: 0.75, bl: 0.3 });
  for (const [a, b, w, hell] of blau) {
    linie(c, bogen(a, b, 1.0), '#2c4fc0', w, { bl: 1, kappe: 'butt' });
    linie(c, bogen(a + 8, b - 8, 1.015), '#2c5fea', w * 0.55, { bl: 0.6 });
    linie(c, bogen(a + 10, b - 10, 0.955), hell, w * 0.34, { a: 0.8, bl: 0.5 });
  }
  linie(c, bogen(118, 160, 0.93), '#a0406a', 0.9, { a: 0.55 });
  // Lichtblitze der Sonne auf dem Ring: brauner Hof, blassgelbe, spitz auslaufende Sicheln laengs des Rings
  for (const [a, b, w] of blitze) {
    const sichel = (k, aus, ein) => {
      const n = 10,
        m = (a + b) / 2,
        z = (i) => m + ((b - a) / 2) * k * ((i / n) * 2 - 1),
        g = (i) => Math.sin((i / n) * Math.PI) ** 0.7;
      return [...Array(n + 1).keys()]
        .map((i) => r(z(i), 1 + aus * g(i) * w))
        .concat([...Array(n + 1).keys()].reverse().map((i) => r(z(i), 1 - ein * g(i) * w)));
    };
    fleck(c, sichel(1.5, 0.12, 0.42), '#8a4f22', 0.5, 4);
    fleck(c, sichel(1.15, 0.05, 0.24), '#d9a45c', 0.75, 2);
    fleck(c, sichel(0.85, 0.03, 0.15), '#fff3cc', 1, 1.1);
  }
  return { r, bogen };
};
const RING1 = P('570,446 579,449.6 583.6,460 582,475 575,490 562,507 549,516 538,516.6 531,510 530,499 533,486 538.6,472 547,459 558,449.6');
const RING2 = P('660,436.4 673,439.4 681.6,449 683.4,461 677,482 663,505 646,521 627,529.4 612,526 603.4,513 603,495 609,475 622,455 640,441.4');
const M1 = [555.4, 480.6],
  M2 = [640.6, 481];

export const instrumente = (c) => {
  teil(c, 'sockel', { rund: 0.12, n: 60, plus: 1 });
  teil(c, 'sockelUnten', { rund: 0.12, n: 60, plus: 1 });
  // Sockel: blauviolette Kante, darunter Braun
  fleck(c, P('518,512 536,517 560,522 600,529 640,536 652,538 640,552 620,551 600,549 570,541 540,532 516,524'), '#34334a', 0.95, 1.6, 0.15);
  linie(c, P('516,526 540,534.5 570,544 600,551.6 640,556 664,550'), '#7a6157', 1.4, { a: 0.35, bl: 1 });
  fleck(c, P('652,520 676,506 690,520 692,590 664,580 646,556'), '#2a190e', 0.7, 6);
  teil(c, 'haubeSeite', { rund: 0.15, n: 60 });
  fleck(c, P('690,424 730,414 734,456 690,464'), '#38374c', 0.8, 3, 0.1);
  linie(c, P('699,420 705,436 697,460'), '#6a6880', 2.6, { a: 0.5, bl: 1.6 });
  linie(c, P('711,424 714,440 708,458'), '#4e4b66', 3, { a: 0.6, bl: 2 });
  // helle Flanke unter der Haube
  fleck(c, P('652,490 668,473.6 688,465.6 740,454 740,474 700,480 668,486 650,496'), '#5d6088', 1, 1, 0.06);
  linie(c, P('670,472.4 690,464.6 712,460 740,454.6'), '#8288b4', 1.2, { a: 0.6, bl: 0.5 });
  teil(c, 'haube', { rund: 0.25, n: 60 });
  drin(
    c,
    T.haube.p,
    () => {
      fleck(c, P('560,428 600,417 640,409 662,414 650,421 600,430 566,440'), '#74543a', 0.35, 4);
      // graue Oberseite, nach rechts blauviolett
      linie(c, P('537,462 538.6,436 543,424 554,415.6 575,409.6 600,403.4 622,399.6 640,398.4 655,400.4'), '#43404a', 4.4, { a: 0.85, bl: 1 });
      linie(c, P('648,400 660,403 671,409 681,417 690,427'), '#55576a', 6, { a: 0.9, bl: 1.6 });
      linie(c, P('655,406 667,412 678,421 688,431'), '#625e74', 1.4, { a: 0.6, bl: 0.8 });
    },
    0.25,
  );
  linie(c, P('536,462 537,437 542,425 552.6,417.6 575,412 600,406 622,401 640,398.6 655,399.6 668,404 682,413 692,421.4'), '#1c1719', 0.8, {
    a: 0.3,
  });
  // Steppnaht: feine graubraune Stiche auf dunkler Rinne
  const naht = P('541,462 541.6,446 543.6,433 551,425.4 564,420.6 590,413 616,407.4 636,405 650,406.6 662,411 672,418.4');
  linie(c, naht, '#3a281e', 2.2, { a: 0.55, bl: 0.6 });
  linie(c, naht, '#a08d80', 0.8, { strich: [1.8, 1.4, 3, 1.2], a: 0.7 });
  // schwarzes Glas unter der Haube
  const glas = P(
    '545,470 549,456 558,446 572,438.6 590,433 620,426.5 650,421.5 668,421.5 684,428 690,440 690,470 676,506 658,528 640,536 600,529 560,520.6 536,514.6 527,506 534,484',
  );
  fleck(c, glas, '#0a0911', 1, 0.5, 0.15);
  drin(
    c,
    glas,
    () => {
      linie(c, P('552,452 574,440 604,433 646,425.6 684,429'), '#1d1719', 7, { bl: 1.6, a: 0.95 });
      linie(c, P('570,446 604,438 646,433 690,432.6'), '#2c272b', 3, { bl: 1.2, a: 0.85 });
      fleck(c, P('628,441 640,430 650,432 646,442 632,452'), '#6e4320', 0.7, 3);
      fleck(c, P('590,442 624,440 612,470 590,500 572,500'), '#07060e', 0.8, 5);
      fleck(c, P('555,516 575,512 600,518 600,528 560,522'), '#2a211e', 0.7, 2.6);
      fleck(c, P('620,530 650,522 662,512 660,530 640,537'), '#4a2e1c', 0.75, 3);
    },
    0.15,
  );
  uhr(c, RING1, M1, {
    striche: [122, 368, 23],
    sd: 5,
    zahlen: [
      ['1', 545, 487.6, 6.4],
      ['4', 559, 465, 5],
      ['5', 567, 461.6, 5.6],
      ['0', 571, 474, 5.6],
      ['8', 545.6, 497, 6.4],
      ['0', 547, 506.4, 5.6],
    ],
    glut: [
      ['545,462 556,456 560,470 556,482 546,482 542,474', '#a8603e', 0.75, 3],
      ['550,494 562,488 568,498 558,510 547,506', '#9a4440', 0.75, 3],
      ['560,470 576,468 574,490 562,496', '#4a2c44', 0.6, 4],
    ],
    blau: [
      [-78, 52, 5, '#a9c2ee'],
      [112, 200, 4.4, '#7f8fd8'],
    ],
    blitze: [
      [212, 278, 1],
      [52, 112, 0.9],
    ],
  });
  linie(c, P('558,474.4 564.6,474.2'), '#f4e8e6', 1.8, { bl: 0.3 });
  fleck(c, P('551,495 556,493.6 557,497 552.6,498.4'), '#e2a0a0', 0.9, 0.8);
  uhr(c, RING2, M2, {
    striche: [106, 374, 35],
    sd: 9,
    zahlen: [
      ['0', 628.4, 515, 7.6],
      ['8', 621, 503.6, 6],
      ['20', 621.4, 488.6, 6.6],
      ['40', 628.4, 473.6, 6.4],
      ['60', 641, 460.6, 6.8],
      ['80', 655, 456, 6.8],
      ['100', 665.4, 460.8, 6.8],
      ['120', 649, 472.4, 5.4],
      ['140', 657, 479.4, 5],
      ['160', 650, 492.6, 5.4],
      ['180', 647.4, 504.8, 7.4],
    ],
    glut: [
      ['630,462 640,450 648,458 648,476 636,478', '#8c3c30', 0.75, 3.4],
      ['630,492 642,488 640,506 630,512 624,504', '#8a4a44', 0.6, 4],
      ['612,480 626,474 624,500 611,506', '#3c2430', 0.5, 5],
      ['652,466 672,456 668,486 652,496', '#2f2742', 0.65, 5],
    ],
    blau: [
      [-78, 0, 6, '#8fb0f2'],
      [92, 200, 5.6, '#7288da'],
    ],
    blitze: [
      [238, 282, 1],
      [66, 118, 0.85],
    ],
  });
  linie(c, P('638.4,492 634,501 629,508.6'), '#e89a86', 1.9, { a: 0.85, bl: 0.6 });
  // Mitte: Fahrspur, roter Wagen, verwaschene Anzeigen
  linie(c, P('593,472.4 584,485 577.4,496'), '#9aa0aa', 1.3, { bl: 0.3 });
  linie(c, P('605.2,472.8 603,486 600.4,499'), '#8a92a0', 1.4, { bl: 0.3 });
  fleck(c, P('587,492 590,482 594,477 600,477 597,488 593,494'), '#c0202c', 0.8, 1.6);
  fleck(c, P('589,490 592,481.4 595,478.8 598.4,479 595.4,488 592,492'), '#e0303a', 1, 0.6);
  fleck(c, P('594.4,480.6 597,481 595.6,485 593,484.4'), '#8a1420', 0.9, 0.5);
  for (const [p, w, a] of [
    ['595,465.6 597,465.4', 2.6, 0.4],
    ['600,465 601.4,464.8', 2.6, 0.45],
    ['604,465 605.4,464.6', 2.8, 0.5],
    ['608.6,467.6 610.4,462.6', 2.8, 0.95],
    ['572.8,502.4 578.8,502', 3.2, 0.8],
    ['584.4,504 597,504.8', 3.8, 0.9],
  ])
    linie(c, P(p), '#f2eff0', w, { a, bl: 0.6, kappe: 'butt' });
  for (const p of ['574,518 575.4,523', '579,518.4 582.6,519 579,524', '585,519 589,520 588,524.6 584,524'].map(P))
    linie(c, p, '#5a5257', 1.4, { a: 0.55, bl: 0.8 });
};
export const zeigerlage = (c, t) => {
  // Tachonadel faellt beim Bremsen
  const w = lerp(-1.42, -1.98, ss(0.5, 1.1, t)),
    m = [641, 482],
    s = [641 + Math.cos(w) * 27, 482 + Math.sin(w) * 25];
  linie(c, [m, s], '#c04a34', 6, { a: 0.45, bl: 2.8 });
  fleck(
    c,
    [
      [m[0] - 2.4, m[1]],
      [s[0] - 0.8, s[1]],
      [s[0] + 0.9, s[1]],
      [m[0] + 2.6, m[1]],
    ],
    '#d8705a',
    0.9,
    0.4,
    0,
  );
  fleck(
    c,
    [
      [m[0] - 0.6, m[1]],
      [s[0], s[1]],
      [m[0] + 1.2, m[1]],
    ],
    '#ffd0bc',
    0.7,
    0.3,
    0,
  );
  // Nabe: violett, unten heller Bogen
  fleck(c, P('633.6,480 637,474.6 643,473.6 647.6,477 647,485 642,490 636,488.6'), '#3c2766', 1, 0.9);
  linie(c, P('634.6,484 638,489 643,490 647.6,485 648,478'), '#8a6ea8', 1.3, { a: 0.8, bl: 0.5 });
  // Drehzahlmesser
  linie(c, P('553,480 551.6,467'), '#d8907e', 1.8, { bl: 0.5 });
  fleck(c, P('550,478 553,474.6 559,475.4 560,482 556,487 551,485'), '#32204c', 1, 0.8);
  linie(c, P('550.6,481 552.4,486 556.6,487 560,482.6 559.4,476.4'), '#8a72b0', 1.1, { a: 0.7, bl: 0.3 });
};

// ---------- Armaturenbrett rechts: Lederkante, Luftduesen, Chromleisten ----------
// Lamellen einer Duese: facherfoermige graugruene Baender mit Schattenfugen; je Zeile y links, y rechts, Staerke, Helligkeit
const lamellen = (c, umriss, x0, x1, zeilen) => {
  fleck(c, umriss, '#0f1418', 1, 0.6, 0.1);
  drin(
    c,
    umriss,
    () => {
      for (const [a, b, w, h] of zeilen) {
        const q = [
          [x0, a],
          [lerp(x0, x1, 0.5), lerp(a, b, 0.5) + 0.5],
          [x1, b],
        ];
        linie(c, q, '#4a5454', w, { bl: 0.7, kappe: 'butt' });
        linie(
          c,
          q.map(([x, y]) => [x, y - w * 0.2]),
          '#98a4a2',
          w * 0.42,
          { bl: 0.5, a: h, kappe: 'butt' },
        );
      }
    },
    0.1,
  );
};
const knauf = (c, x, y, k = 1) => {
  linie(
    c,
    [
      [x + 2 * k, y + 0.4],
      [x + 13 * k, y - 4.6 * k],
    ],
    '#aeb8b8',
    2.6 * k,
    { bl: 0.8, a: 0.8 },
  );
  fleck(
    c,
    P('-4,1.4 -1,-2 5,-3 6,0 1,2.6').map(([a, b]) => [x + a * k, y + b * k]),
    '#f2f6f6',
    1,
    0.9,
  );
};
export const dashhinten = (c) => teil(c, 'dashUnten', { rund: 0.02, n: 50 });
export const dash = (c) => {
  fleck(c, P('616,434 720,388 960,270 960,410 860,440 740,456 640,470 626,452'), '#15141f', 1, 0, 0);
  teil(c, 'dashRot', { rund: 0.02 });
  teil(c, 'dashGrau', { rund: 0.02 });
  fleck(c, P('736,384 765,382.6 760,436 733,441'), '#1f1a2c', 1, 1, 0.05);
  fleck(c, P('734,410 758,406 757,433 733,436'), '#050107', 0.95, 5);
  teil(c, 'dashOben', { rund: 0.08 });
  linie(c, P('617,430 622,418 632,409 645,399 666,385 690,370 720,355 760,335 800,314 860,284 960,228'), '#191c18', 1.6, { rund: 0.1, a: 0.85 });
  linie(c, P('618,431 623,420 633,411 646,401 667,387 691,372 760,337.4 860,286.6 960,231'), '#8482a0', 0.8, { rund: 0.1, a: 0.5 });
  // Obere Naht: feine, helle Linie, erst weit hinten in Stiche aufgeloest; links ueber den Duesen nur ein blauer Schimmer
  linie(c, P('733,380.6 760,368.4 800,348.6 850,325 890,306 960,272.6'), '#2c0a28', 2, { a: 0.6, bl: 0.6 });
  linie(c, P('732,379.4 757,368 786,353.4 815,339 842,325.8'), '#dcb2dc', 1.5, { bl: 0.3 });
  linie(c, P('842,325.8 866,314.4 890,302.8 960,269.6'), '#f2dcf0', 2.4, { strich: [5, 1.6], kappe: 'butt', bl: 0.3 });
  linie(c, P('672,411 700,396 726,383 738,377.4'), '#4a68b4', 2, { a: 0.75, bl: 1 });
  linie(c, P('617,434 628,428 646,420.4 658,414 672,407'), '#6a2a5e', 3, { a: 0.8, bl: 1.2 });
  // Untere Naht: links feine Punkte, nach rechts groebere Stiche
  linie(c, P('760,419 786,411.6 822,401'), '#e0c0cc', 1.3, { strich: [1.6, 1], kappe: 'butt', bl: 0.2 });
  linie(c, P('822,401 844,393.4 880,381 960,354'), '#f0dce4', 2.6, { strich: [3.6, 3.2], bl: 0.4, kappe: 'butt' });
  // Duesen
  const D1 = P('624,439 640,430 657,420 663,424 663,450 645,454 626,458.6 623,449'),
    D2 = P('667,419 690,406 712,394 727,386.6 730,402 728,430 724,438 700,445 670,449');
  lamellen(c, D1, 623, 663, [
    [438, 423.6, 3, 0.7],
    [444, 431, 2.6, 0.55],
    [450.4, 439, 2.6, 0.55],
    [456.6, 447, 2.2, 0.4],
  ]);
  lamellen(c, D2, 667, 730, [
    [420, 388, 3, 0.65],
    [428, 401, 3, 0.45],
    [434, 412, 2.8, 0.55],
    [440, 420, 2.8, 0.7],
    [445.6, 429, 2.2, 0.4],
  ]);
  linie(c, P('668,449.6 690,446 710,441 727,435'), '#4577c8', 2, { bl: 0.7 });
  linie(c, P('626,440 640,431 656,422 662,420'), '#4a66b0', 1.4, { a: 0.7, bl: 0.7 });
  knauf(c, 636, 439, 0.7);
  knauf(c, 687, 419);
  linie(c, P('625,441 625.6,450 628,460'), '#2f5cc0', 3, { bl: 0.7 });
  linie(c, P('626,452 627.4,458'), '#a9c6f8', 1.4, { bl: 0.5 });
  // Stege zwischen den Duesen: oben weisslich, darunter violett und blau
  fleck(c, P('658,415 666,412.6 669,425 671,440 669,452 663,452.6 662,438 660,426'), '#4a5cae', 1, 0.8, 0.3);
  fleck(c, P('661,418 666,418 667.6,427 665,430 662,425'), '#dfe2fb', 1, 0.8);
  linie(c, P('665.6,430 668,438 667,446'), '#8d5c90', 2, { a: 0.7, bl: 0.8 });
  linie(c, P('670,434 671.6,441 671,448'), '#5b8ae0', 1.6, { bl: 0.6 });
  fleck(c, P('726.6,384 738.6,379 739.6,392 737,404 731,409.6 727.6,400'), '#3f66d4', 1, 0.7, 0.3);
  fleck(c, P('733,386 738.4,385 738.6,397 735,403.6 732.6,396'), '#d3dcf8', 0.95, 0.9);
  fleck(c, P('729,410 736,409 737,422 732,435 725,440 726,426'), '#414b56', 1, 0.9, 0.3);
  linie(c, P('733.6,411 734.8,421 731,431'), '#8794a2', 1.5, { a: 0.8, bl: 0.7 });
  // Leisten darunter: blauer Lichtstreifen, davor Beige und Dunkelbraun, nach rechts breiter
  const leiste = (pkt, col, w, a = 0.95, bl = 0.6) => linie(c, P(pkt), col, w, { rund: 0.15, a, bl, kappe: 'butt' });
  leiste('640,462 690,452 740,441 800,427 868,409.6 960,386', '#25294a', 9, 0.8, 1.4);
  leiste('626,461 660,456 700,449 740,441 760,436.6', '#4777c4', 3, 0.95);
  leiste('756,437.6 800,425.4 868,409.4 960,386', '#3f78d0', 5.2, 1, 0.9);
  leiste('800,424.4 868,408 960,384.6', '#64a2f4', 1.6, 0.6);
  leiste('664,458 700,452 740,443.6 780,434 820,425 870,413.6 960,391', '#8d8078', 1.4, 0.85, 0.5);
  leiste('740,447.6 780,438.6 830,427.6 870,418.6 960,397', '#4a3626', 2.6, 0.9);
  leiste('740,450.4 780,441.6 830,430.6 870,421 960,400', '#7c5a38', 2.6, 0.9);
  leiste('628,465.4 660,460.6 700,453.6 740,448', '#46669c', 2.2, 0.85);
  leiste('660,464 700,457 740,450.6', '#5e6a78', 1.4, 0.6);
  // Holzleiste im Sonnenlicht
  fleck(c, P('742,456.4 756,452 800,443 860,430.6 960,408 960,424 860,442.6 764,458 750,458.6'), '#fff3b8', 1, 0.7, 0.05);
  leiste('748,461.6 764,461 800,453.6 860,445.6 960,427', '#a48c62', 3, 0.85, 1);
  fleck(c, P('631,470 640,467.6 655,466.6 648,474.6 641,477 635,475'), '#dcc088', 0.95, 1.2, 0.2);
};
// Rotes Spiegelbild des Polsters auf dem Steg, sobald die Sonne herumwandert
export const stegrot = (c, t) => {
  c.globalAlpha = ss(0.36, 0.5, t);
  fleck(c, P('661,424 665,423 669,434 669,452 664,453 663,438'), '#b8324a', 0.9, 0.9);
  linie(c, P('664,428 667,438 667,449'), '#f4b4c4', 1.2, { bl: 0.3 });
  c.globalAlpha = 1;
};
