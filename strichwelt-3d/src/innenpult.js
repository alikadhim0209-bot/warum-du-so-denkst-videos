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
const uhr = (c, umriss, m, { striche, zahlen, blitze, sd, glut }) => {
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
  // Ring: grauer Chrom, rechts oben und links unten blau hinterleuchtet
  linie(c, voll(1), '#1a1c2c', 2.6, { zu: true });
  linie(c, voll(0.985), '#8e93a4', 1, { zu: true, a: 0.9 });
  const blau = (a, b, w) => {
    linie(c, bogen(a, b, 1.015), '#2f55d6', w * 0.8, { bl: 0.6 });
    linie(c, bogen(a + 6, b - 6, 1.03), '#4f7cf4', w * 0.4, { bl: 0.3 });
    linie(c, bogen(a + 8, b - 8, 0.965), '#c3d4f6', 0.9, { a: 0.9 });
  };
  blau(-82, 8, 3.6);
  blau(100, 196, 4.6);
  linie(c, bogen(112, 165, 0.94), '#c04a78', 0.9, { a: 0.6 });
  linie(c, bogen(8, 60, 0.985), '#c9ccd8', 1, { a: 0.55 });
  // Lichtblitze der Sonne auf dem Ring: goldener Hof, weisser Kern
  for (const [a, b, s] of blitze) {
    const w = (a + b) / 2;
    fleck(c, [...bogen(a - 6, b + 6, 1.18, 8), ...bogen(a - 6, b + 6, 0.72, 8).reverse()], '#a8762a', 0.36 * s, 4, 0.5, 'lighter');
    linie(c, bogen(a, b, 1, 10), '#e8b85a', 4 * s, { bl: 1.3 });
    linie(c, bogen(w - (b - a) * 0.3, w + (b - a) * 0.3, 0.99, 8), '#fff6d6', 2.8 * s, { bl: 0.7 });
    for (let i = 0; i < 5; i++) {
      const v = a + R() * (b - a);
      linie(c, [r(v, 1.02), r(v + 3, 0.78 + R() * 0.1)], '#ffe6a8', 0.8, { a: 0.55, bl: 0.4 });
    }
  }
  return { r, bogen };
};
const RING1 = P('569,446 579,449.6 583.6,461 580.6,478 572.6,494 560,509 546,517 534.6,514 530,503 533.6,487 541.6,470.6 554.6,454');
const RING2 = P('659,435.6 673,438 683,448 684,461 677,482 662,505 644,521.6 626,529.6 611,527 602.6,513 604,494 612.6,474 628,455 643.6,441.4');
const M1 = [556, 482],
  M2 = [642, 483];

export const instrumente = (c) => {
  teil(c, 'sockel', { rund: 0.12, n: 60, plus: 1 });
  teil(c, 'sockelUnten', { rund: 0.12, n: 60, plus: 1 });
  linie(c, P('516,521 545,531 600,541 640,545 664,538'), '#2b2530', 2.4, { a: 0.55, bl: 1.2 });
  fleck(c, P('652,520 676,506 690,520 692,590 664,580 650,556'), '#140d0c', 0.55, 7);
  teil(c, 'haubeSeite', { rund: 0.15, n: 60 });
  linie(c, P('704,424 711,440 706,462'), '#6b6880', 4, { a: 0.35, bl: 3 });
  teil(c, 'haube', { rund: 0.25, n: 60 });
  drin(
    c,
    T.haube.p,
    () => {
      fleck(c, P('560,428 600,417 640,409 662,414 650,421 600,430 566,440'), '#7a5a34', 0.35, 4);
      linie(c, P('655,400 668,404.6 682,413.6 691,421'), '#5e5a70', 5, { a: 0.7, bl: 2 });
    },
    0.25,
  );
  // Oberkante: feiner Lichtsaum, dunkle Linie
  linie(c, P('535,462 536,436 541,424 552,416 575,410.4 600,404.4 622,399.4 640,397 655,398 668,402.4 682,411.4 692,420'), '#cfc9d6', 0.9, {
    a: 0.55,
  });
  linie(c, P('536,462 537,437 542,425 552.6,417.6 575,412 600,406 622,401 640,398.6 655,399.6 668,404 682,413 692,421.4'), '#1c1719', 1.6, {
    a: 0.75,
  });
  // Steppnaht: cremefarbene Stiche in verschiedener Laenge, darunter Schattenrinne
  const naht = P('541,462 541.6,446 543.6,433 551,425.4 564,420.6 590,414.2 616,409.2 636,406.6 650,408 662,412 672,419');
  linie(
    c,
    naht.map(([x, y]) => [x + 0.4, y + 1.3]),
    '#2c1d14',
    1.8,
    { a: 0.7 },
  );
  linie(c, naht, '#a98a6a', 0.7, { a: 0.8 });
  linie(c, naht, '#fff0dc', 0.85, { strich: [2.2, 1.1, 5, 1.6, 3, 0.9], a: 0.95 });
  // schwarzes Glas unter der Haube
  const glas = P(
    '545,470 549,456 558,446 572,438.6 590,433 620,426.5 650,421.5 668,421.5 684,428 690,440 690,470 676,506 658,528 640,536 600,529 560,520.6 536,514.6 527,506 534,484',
  );
  fleck(c, glas, '#08080d', 1, 0.5, 0.15);
  drin(
    c,
    glas,
    () => {
      linie(c, P('556,451 574,441 604,434 646,427 684,433'), '#2a2527', 6, { bl: 2.6, a: 0.9 });
      fleck(c, P('628,441 640,433 650,434 644,444 632,448'), '#8a5020', 0.55, 4);
      fleck(c, P('590,440 624,436 612,470 590,500 572,500'), '#04040a', 0.8, 5);
    },
    0.15,
  );
  linie(c, P('536,515 560,521 600,529.4 640,536.4 656,529'), '#0a0608', 1.6, { a: 0.8 });
  uhr(c, RING1, M1, {
    striche: [116, 374, 23],
    sd: 5,
    zahlen: [
      ['1', 543, 484, 6.4],
      ['4', 557, 468, 5.4],
      ['5', 568, 464, 5.6],
      ['0', 571, 475, 5.6],
      ['8', 546, 497, 6],
    ],
    glut: [
      ['548,462 560,470 556,486 546,492 542,480', '#b4442a', 0.5, 4],
      ['550,492 562,488 566,498 554,508 546,504', '#b02c34', 0.55, 3.4],
      ['564,470 576,474 570,492 562,488', '#4a2c60', 0.4, 4],
    ],
    blitze: [
      [230, 266, 1],
      [54, 94, 0.85],
    ],
  });
  uhr(c, RING2, M2, {
    striche: [106, 374, 35],
    sd: 9,
    zahlen: [
      ['0', 630, 514.6, 7.6],
      ['8', 623, 501, 6],
      ['20', 623, 488, 6.6],
      ['40', 631, 473, 6.6],
      ['60', 643, 461, 6.8],
      ['80', 656, 455, 6.8],
      ['100', 666, 460, 6.8],
      ['120', 652, 470.6, 5.4],
      ['140', 663, 474, 5],
      ['160', 654, 492, 5.4],
      ['180', 649, 504.6, 7.4],
    ],
    glut: [
      ['626,458 640,450 648,472 640,486 626,478', '#a83c1e', 0.5, 5],
      ['634,492 648,488 648,510 632,516 626,504', '#8a2c26', 0.45, 4.6],
      ['614,488 630,480 628,504 614,508', '#4e1c24', 0.4, 5],
      ['656,470 672,460 668,486 654,494', '#2c1c3c', 0.4, 5],
    ],
    blitze: [
      [240, 268, 1.1],
      [74, 112, 0.95],
    ],
  });
  linie(c, P('641,508 643,497 642,489'), '#ff6a3a', 1.7, { a: 0.85, bl: 0.5 });
  // Mitte: Fahrspur, roter Wagen, verwaschene Anzeigen
  linie(c, P('592.6,471 584,484 577,497'), '#a7adb8', 1.1);
  linie(c, P('604.6,471 603,484 600,498'), '#8f98a4', 1.1);
  fleck(c, P('588,485 593,476 600,477 599,488 593,495 587,494'), '#ff1a20', 0.4, 2.2);
  fleck(c, P('588.6,486 592.6,478.4 597.4,478 596,486 592.6,493 588,493'), '#dc2230', 1, 0.4);
  fleck(c, P('593.6,481 597,481 596,485 592.6,485'), '#5e0a12', 0.9, 0.4);
  fleck(c, P('592,487.6 595,487.6 594,490 591.4,490'), '#5e0a12', 0.8, 0.4);
  for (const [p, w, a] of [
    ['593,464.6 595,464.4', 1.6, 0.5],
    ['597.6,464.4 599,464.2', 2, 0.6],
    ['601.6,464.6 603,463.6', 2.4, 0.7],
    ['606.6,466 608.6,461', 2.4, 0.95],
    ['572,502.4 576.6,502.6', 3.4, 0.85],
    ['583,503.4 597,504.4', 3.6, 0.95],
  ])
    linie(c, P(p), '#f6f4f2', w, { a, bl: 0.35, kappe: 'butt' });
  linie(c, P('586,502 587,505.6'), '#2a2a30', 0.8);
  linie(c, P('591,502.4 592,506'), '#2a2a30', 0.8);
  for (const p of ['570,516 575,517 573,523', '578,517 577,523.6', '582,518 586,519 583,524.6'].map(P))
    linie(c, p, '#46464e', 1.2, { a: 0.45, bl: 0.6 });
};
export const zeigerlage = (c, t) => {
  // Tachonadel faellt beim Bremsen
  const w = lerp(-1.42, -1.98, ss(0.5, 1.1, t)),
    m = [641, 482],
    s = [641 + Math.cos(w) * 27, 482 + Math.sin(w) * 25];
  linie(c, [m, s], '#ff4a14', 6, { a: 0.5, bl: 2.8 });
  fleck(
    c,
    [
      [m[0] - 2.4, m[1]],
      [s[0] - 0.8, s[1]],
      [s[0] + 0.9, s[1]],
      [m[0] + 2.6, m[1]],
    ],
    '#f4602c',
    1,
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
    '#ffb48c',
    0.7,
    0.3,
    0,
  );
  // Nabe: dunkel, violetter Halbring
  fleck(c, P('634.6,481 638,475 644,474 648.6,478 647.6,486 642.6,490 636,488'), '#1d1230', 1, 0.7);
  linie(c, P('635.6,484 638.6,489 644,490 648.4,485 648.6,479'), '#5b3f96', 1.5, { a: 0.9, bl: 0.3 });
  fleck(c, P('639,477 644,476.6 645,480 640,481.6'), '#4a3a86', 0.7, 1.4);
  // Drehzahlmesser
  linie(c, P('553,481 550,467'), '#ff7a48', 1.8, { bl: 0.3 });
  fleck(c, P('549,480 553,476 559,477.6 560.6,484 555.6,488.6 550,486'), '#1f1232', 1, 0.6);
  linie(c, P('549.6,482 552,487.4 557,488.6 561,484 559.6,478'), '#7a5cb4', 1.1, { a: 0.8 });
};

// ---------- Armaturenbrett rechts: Lederkante, Luftduesen, Chromleisten ----------
// Lamellen einer Duese: unruhige, schraege Lichtlinien auf Schwarz
const lamellen = (c, umriss, y0, steig, n, abstand, sd) => {
  const R = rng(sd),
    X = umriss.map((q) => q[0]),
    x0 = Math.min(...X),
    x1 = Math.max(...X),
    b = x1 - x0;
  fleck(c, umriss, '#101613', 1, 0.5, 0.1);
  drin(
    c,
    umriss,
    () => {
      for (let i = 0; i < n; i++) {
        const y = (x) => y0 + i * abstand + (x - x0) * steig + (R() - 0.5) * 0.7,
          pkt = [0, 0.3, 0.65, 1].map((u) => [x0 + u * b, y(x0 + u * b)]);
        linie(c, pkt, ['#59645c', '#6f7a70', '#4c5a5c', '#7f8a80'][(R() * 4) | 0], 1.1 + R() * 0.7, { kappe: 'butt', a: 0.95 });
        // helle Bruchstuecke, vorn kraeftig
        const s = R() * 0.25,
          e = s + 0.18 + R() * 0.3;
        linie(
          c,
          [
            [x0 + s * b, y(x0 + s * b) - 0.4],
            [x0 + e * b, y(x0 + e * b) - 0.4],
          ],
          ['#c3d2e2', '#a9c0dc', '#e4ecec'][(R() * 3) | 0],
          0.9 + R() * 0.8,
          { a: 0.55 + R() * 0.45, bl: 0.2 },
        );
        if (R() < 0.5)
          linie(
            c,
            [
              [x0, y(x0) + 1],
              [x0 + b * 0.2, y(x0 + b * 0.2) + 1],
            ],
            '#4f86d8',
            1.3,
            { a: 0.8, bl: 0.3 },
          );
        if (R() < 0.35)
          linie(
            c,
            [
              [x1 - b * 0.35, y(x1 - b * 0.35) + 1.4],
              [x1, y(x1) + 1.4],
            ],
            '#7a6a48',
            0.9,
            { a: 0.7 },
          );
      }
    },
    0.1,
  );
};
const knauf = (c, x, y) => {
  fleck(
    c,
    P('-2,3 8,-4 22,-7 26,-2 14,4 4,7').map(([a, b]) => [x + a, y + b]),
    '#39413f',
    0.95,
    1,
  );
  fleck(
    c,
    P('-2,2 6,-4 13,-6 12,-1 6,3 0,5').map(([a, b]) => [x + a, y + b]),
    '#c6cdcd',
    1,
    1,
  );
  fleck(
    c,
    P('0,0 6,-4 10,-4 6,0').map(([a, b]) => [x + a, y + b]),
    '#ffffff',
    1,
    0.7,
  );
};
export const dashhinten = (c) => teil(c, 'dashUnten', { rund: 0.02, n: 50 });
export const dash = (c) => {
  fleck(c, P('616,434 720,388 960,270 960,410 860,440 740,456 640,470 626,452'), '#15141f', 1, 0, 0);
  // kleines magentarotes Stueck links unter der Naht
  fleck(c, P('616,433 640,424 630,434 625,446 619,440'), '#6d1240', 0.9, 0.8);
  teil(c, 'dashRot', { rund: 0.02 });
  teil(c, 'dashGrau', { rund: 0.02 });
  linie(c, P('756,392 757,424'), '#8a2a68', 1.2, { a: 0.7 });
  fleck(c, P('734,390 757,390 757,438 733,441'), '#1b1822', 1, 0.8, 0.05);
  fleck(c, P('734,412 757,408 757,438 733,441'), '#060409', 0.9, 4);
  teil(c, 'dashOben', { rund: 0.08 });
  linie(c, P('617,430 622,418 632,409 645,399 666,385 690,370 720,355 760,335 800,314 860,284 960,228'), '#191c18', 1.6, { rund: 0.1, a: 0.85 });
  linie(c, P('618,431 623,420 633,411 646,401 667,387 691,372 760,337.4 860,286.6 960,231'), '#8482a0', 0.8, { rund: 0.1, a: 0.5 });
  // Naht: vorn eine durchgehende helle Linie, hinten einzelne Stiche
  linie(c, P('620,430.6 660,413.4 720,387.6 780,360.6 850,327 960,271.6'), '#2c0a28', 2.2, { a: 0.8 });
  linie(c, P('620,428.8 660,411.8 700,394.6 722,385.4'), '#f3e6f4', 1.5);
  linie(c, P('624,426 660,410 700,392.6 716,386'), '#6d7fc4', 0.8, { a: 0.7 });
  linie(c, P('722,385.4 780,358.6 850,325 960,269.6'), '#fdf0f8', 2.1, { strich: [2.2, 1.5], kappe: 'butt' });
  linie(c, P('754,424 780,416.4 810,408 850,396 960,366.4'), '#f7ecf2', 2.2, { strich: [2, 2.6], kappe: 'butt' });
  // Duesen
  const D1 = P('622,434 640,425 657,416.6 661,420 661,451 640,456 625,459 621,448'),
    D2 = P('667,424 690,410 712,398 726,391 727,414 724,438 700,443 670,449');
  lamellen(c, D1, 436, -0.33, 9, 3.4, 3);
  lamellen(c, D2, 430, -0.42, 13, 3.3, 8);
  fleck(c, P('668,418 700,402 726,390 724,394 700,407 668,424'), '#3a5fb0', 0.55, 1.4);
  knauf(c, 632, 440);
  knauf(c, 682, 420);
  fleck(c, P('620,436 625,434 627,448 629,458 625,460 621,450'), '#2f58b8', 0.75, 1);
  linie(c, P('623,452 627,456 630,459'), '#c4dcff', 1.6, { bl: 0.4 });
  // blaue Stege zwischen den Duesen
  fleck(c, P('658,417 664,416 669,425 670,440 668,453 662,453 662,438 660,426'), '#2b4aa4', 1, 0.6, 0.3);
  fleck(c, P('661,418 665,418 668,427 667,434 663,430'), '#dbe6ff', 0.95, 0.7);
  linie(c, P('665,432 668,440 668,448'), '#7ea2f0', 1.3, { bl: 0.3 });
  fleck(c, P('725,390 734,385 736,398 732,411 728,413 725,402'), '#3f66c4', 1, 0.5, 0.3);
  fleck(c, P('729,390 734,388 735,398 731,404 729,398'), '#cfdcfa', 0.95, 0.8);
  fleck(c, P('727,413 732,412 734,424 729,438 721,440 722,428'), '#2a3038', 1, 0.6, 0.3);
  linie(c, P('731,413 734,424 730,436 726,440'), '#98a6b8', 1.2, { a: 0.9 });
  // Chromleisten darunter: Blau, Schwarz und Messing im Wechsel, nach rechts auseinanderlaufend
  const leiste = (d, col, w, a = 0.95) =>
    linie(
      c,
      P('626,456 662,451 720,441 780,428 860,411 960,389').map(([x, y]) => [x, y + d]),
      col,
      w,
      { rund: 0.15, a },
    );
  for (const [d, col, w, a] of [
    [1, '#101a30', 4],
    [2.6, '#4a78c4', 2.4],
    [2, '#86acec', 0.7, 0.7],
    [5, '#0f1a34', 1.6],
    [6.4, '#5a6a72', 1, 0.8],
    [8, '#2c5296', 2.2],
    [9.6, '#4f86d6', 1.4],
    [11.6, '#14141c', 1.6],
    [13, '#a08252', 1.3],
    [14.4, '#3a2c20', 1.4, 0.8],
  ])
    leiste(d, col, w, a);
  linie(c, P('640,470.4 680,464 720,457'), '#d6b27a', 0.8, { a: 0.6 });
  // Holzleiste im Sonnenlicht
  fleck(c, P('740,458 760,454 860,433 960,411 960,424 860,445 764,462.6 748,461'), '#ffeaa4', 1, 0.5, 0.05);
  linie(c, P('746,462 764,464 860,446.4 960,425'), '#8a6226', 1.8, { a: 0.8 });
  fleck(c, P('634,473 645,470 656,467 650,474 642,478 637,477'), '#fff0b8', 1, 0.6, 0.2);
  linie(c, P('632,472.6 644,470 658,466.6'), '#9a7434', 1.2, { a: 0.8 });
  linie(c, P('638,478 646,477.6 652,474'), '#b88a3a', 1, { a: 0.7, bl: 0.4 });
};
// Rotes Spiegelbild des Polsters auf dem Steg, sobald die Sonne herumwandert
export const stegrot = (c, t) => {
  c.globalAlpha = ss(0.36, 0.5, t);
  fleck(c, P('661,424 665,423 669,434 669,452 664,453 663,438'), '#b8324a', 0.9, 0.9);
  linie(c, P('664,428 667,438 667,449'), '#f4b4c4', 1.2, { bl: 0.3 });
  c.globalAlpha = 1;
};
