// Oberer Innenraum von Dales Auto (Szene A): Dachhimmel mit Schiebedach, Lampenleiste, Sonnenblende mit Aufkleber, Innenspiegel.
// Koordinaten = Pixel im Referenzbild der jeweiligen Lage. Umrisse und Farben: innenflaechen.js (abgelesen/gemessen).
import { rng } from './engine.js';
import { flaeche, fleck, linie, kurve } from './mal.js';
import { T2 as T } from './innenflaechen.js';

export const P = (s) => s.split(' ').map((q) => q.split(',').map(Number));
export const teil = (c, n, o = {}) => flaeche(c, T[n], { rund: 0.25, ...o });
// innerhalb eines Umrisses malen
export const drin = (c, p, malen, rund = 0.25) => {
  c.save();
  kurve(c, p, true, rund);
  c.clip();
  malen();
  c.restore();
};
// harte Kante: dunkler Zug, daneben ein duenner heller Lichtsaum (versetzt um dx,dy)
export const saum = (c, p, { dunkel = '#0c0d10', w = 1.6, hell = '#f2f2f6', hw = 1.1, dx = 0, dy = 1.4, a = 1, rund = 0.3, zu = false } = {}) => {
  linie(
    c,
    p.map(([x, y]) => [x + dx, y + dy]),
    hell,
    hw,
    { rund, zu, a },
  );
  if (w) linie(c, p, dunkel, w, { rund, zu });
};
// unruhige Struktur: viele kurze Glanzer und Schatten in einer Flaeche
export const korn = (c, p, n, { hell = '#ffffff', dunkel = '#000000', a = 0.12, w = 1, l = 3, dir = [1, 0], sd = 5, rund = 0.25 } = {}) => {
  const r = rng(sd),
    X = p.map((q) => q[0]),
    Y = p.map((q) => q[1]),
    x0 = Math.min(...X),
    y0 = Math.min(...Y),
    b = Math.max(...X) - x0,
    h = Math.max(...Y) - y0;
  drin(
    c,
    p,
    () => {
      c.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const x = x0 + r() * b,
          y = y0 + r() * h,
          s = l * (0.4 + r());
        c.strokeStyle = r() < 0.5 ? hell : dunkel;
        c.globalAlpha = a * (0.4 + 0.9 * r());
        c.lineWidth = w * (0.5 + r());
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + dir[0] * s, y + dir[1] * s);
        c.stroke();
      }
    },
    rund,
  );
};

// ---------- Dachhimmel mit Schiebedach ----------
export const dach = (c) => {
  teil(c, 'himmelstoff', { rund: 0.2 });
  // Fuge des Himmelstoffs hinter dem Spiegel, Naht zur Blende
  linie(c, P('268,166 296,194'), '#c4c4ae', 1.1, { a: 0.7 });
  teil(c, 'glas', { rund: 0.12 });
  // zarte Schleier im Glas
  drin(
    c,
    T.glas.p,
    () => {
      fleck(c, P('96,60 122,86 170,140 150,132 110,96'), '#3f87b4', 0.35, 6);
      fleck(c, P('30,60 60,50 90,70 70,96 34,90'), '#2a5ea6', 0.3, 9);
    },
    0.12,
  );
  // Fensterrahmen: olivschwarze Kehle am Glas, davor die silbergraue Leiste
  fleck(
    c,
    P('-206,-300 -28,-86 2,-51 22,-28 72,29 122,89 172,149 182,158 192,166 200,152 172,130 122,62 72,-5 22,-67 -28,-130 -206,-354'),
    '#494c41',
    1,
    0.8,
    0.06,
  );
  const leiste = c.createLinearGradient(-60, -160, 210, 170);
  leiste.addColorStop(0, '#8c938b');
  leiste.addColorStop(0.5, '#949e96');
  leiste.addColorStop(1, '#a0aca2');
  fleck(
    c,
    P('-206,-374 -28,-148 22,-83 72,-17 122,49 172,116 200,153 214,171 186,170 180,158 172,137 122,69 72,4 22,-58 -28,-120 -206,-344'),
    leiste,
    1,
    0.7,
    0.06,
  );
  // Glasunterkante: dunkle Dichtung, helle Kante, brauner Schattenstreif
  teil(c, 'glasunten2', { rund: 0.2 });
  teil(c, 'glasunten', { rund: 0.12 });
  linie(c, P('60,164.4 120,160.4 184,157.4'), '#1d3c78', 0.8, { a: 0.7 });
  linie(c, P('74,178 128,174.6 180,170'), '#f3f1ea', 1.3, { kappe: 'butt' });
  linie(c, P('90,175 130,172.6 178,168.6'), '#14141a', 1.2, { a: 0.75 });
  // Lichtsaum am Glasrand, dunkler Falz an der Aussenkante
  linie(c, P('-206,-300 -28,-86 22,-28 72,29 122,89 172,149'), '#9db8bc', 1.2, { rund: 0.1, a: 0.6, bl: 0.5 });
  linie(c, P('-206,-376 -28,-150 22,-84 72,-18 122,48 172,115 200,152 215,171'), '#2a2d27', 1.5, { rund: 0.1, bl: 0.2 });
  linie(c, P('184,156 183,164 178,170'), '#e8ecf4', 1, { a: 0.8 });
  // linke Leiste
  teil(c, 'dachlinks', { rund: 0.1 });
  fleck(c, P('-300,-90 -28,93 22,131 78,185 60,187 20,160 -300,10'), '#8c8e7c', 1, 0.6, 0.05);
  linie(c, P('-300,-84 -28,99 22,137 76,188'), '#7d8894', 3, { rund: 0.05, a: 0.55, bl: 0.7 });
  linie(c, P('-300,-90 -28,93.6 22,131.6 76,184'), '#f4f5f8', 1.7, { rund: 0.05, bl: 0.2 });
  linie(c, P('-300,199 20,191.5 84,188.5'), '#5a5b40', 3, { rund: 0.1, kappe: 'butt' });
  linie(c, P('-300,196.6 20,189.4 80,187'), '#2c2e20', 0.8, { rund: 0.1, a: 0.7 });
};

// ---------- Lampenleiste ----------
const LAMPE1 = [
  P('226.6,145 232,142 246,140.4 278,138.4 294,141 306,158 316.4,173 300,176.6 284,178 262,177.4 250,170 238,158'),
  P('241.6,153.4 250,148 264,146 282,147 296,155 303.6,163 305,170 298,175 284,176.6 264,175 254,169.4 246,161'),
];
const LAMPE2 = [
  P('285,203.6 300,200.8 332,198.8 340,202 348,213 355.4,225 340,229 326,230 313,230 300,219'),
  P('295.4,211 301,206 316,204 330,205 342,213 346.4,222 340,227.4 324,228.8 310,227 300,218'),
];
const lampe = (c, [rand, glas]) => {
  fleck(c, rand, '#080a08', 1, 0, 0.1);
  fleck(c, rand, '#080a08', 1, 0, 0.1);
  drin(
    c,
    glas,
    () => {
      fleck(c, glas, '#a3a99e', 1, 0, 0.3);
      fleck(
        c,
        glas.map(([x, y]) => [x - 26, y - 12]),
        '#a6aeb0',
        0.7,
        4,
      );
      fleck(
        c,
        glas.map(([x, y]) => [x + 30, y + 8]),
        '#9aa494',
        0.7,
        5,
      );
    },
    0.3,
  );
  linie(c, glas, '#c4c9c0', 0.9, { zu: true, a: 0.5, rund: 0.3, bl: 0.3 });
};
export const lampen = (c) => {
  // rotes Feld, dunkler Saum und graublauer Himmelsschein neben der Leiste
  fleck(c, P('224,-40 330,-40 330,70 290,96 244,98 242,40'), '#2a0c12', 1, 0.4, 0.1);
  fleck(c, P('240,30 262,40 270,70 262,96 244,96 246,64'), '#4a0c1c', 0.8, 5);
  fleck(c, P('262,-40 330,-40 346,92 334,104 312,84 290,60 272,30'), '#17181d', 1, 5, 0.2);
  fleck(c, P('284,-40 350,-40 350,112 334,112 318,84 300,56 286,30'), '#5e6878', 0.95, 3, 0.1);
  fleck(c, P('306,20 326,20 330,46 322,60 312,44'), '#7d94b0', 0.7, 6);
  linie(c, P('278,30 298,60 318,92 332,112'), '#1c2126', 5, { a: 0.8, bl: 2 });
  teil(c, 'lampenrot', { rund: 0.12 });
  fleck(c, P('320,234 372,231 372,240 364,247 330,247'), '#250103', 0.9, 1, 0.1);
  // rechts vom Halteclip laeuft das Rot in den schwarzen Falz der Leiste
  fleck(c, P('262,-40 280,-40 288,36 304,62 320,90 335,114 324,106 308,98 292,97 268,97 262,66'), '#15151a', 0.92, 3, 0.1);
  // Kante der Leiste oben links (zweite Lampenleiste davor), daneben ein grauer Haken
  fleck(c, P('216,-30 226,6 232,34 240,50 246,63 248,78 244,87 237,95 228,98 206,99 206,-30'), '#7d8070', 1, 0.5, 0.3);
  fleck(c, P('216,10 230,30 242,58 244,72 236,66 226,44 212,40'), '#9594a0', 0.8, 5);
  linie(c, P('226,6 232,34 240,50 246,63'), '#c4c0c6', 1.1, { a: 0.8, bl: 0.4 });
  linie(c, P('248,80 244,88 237,95.6 216,98.6'), '#1d1512', 1.3, { bl: 0.3 });
  fleck(c, P('247.6,76.4 254,75.6 259,83 263,91 258,92.6 251,86'), '#a28f92', 0.95, 0.8);
  teil(c, 'lampe', { rund: 0.35 });
  drin(
    c,
    T.lampe.p,
    () => {
      // helle Oberseite mit weicher Unterkante, breiter Lichtstreif am rechten Rand
      fleck(c, P('170,122 170,90 330,84 338,126 310,118 240,116 200,116'), '#b4bfca', 0.95, 5, 0.1);
      fleck(c, P('180,122 200,121 336,126 340,140 260,136 180,134'), '#8f978f', 0.6, 5);
      linie(c, P('318,108 336,130 352,158 368,186 381,212'), '#a6aabc', 8, { bl: 3, a: 0.7 });
      fleck(c, P('296,130 326,134 350,170 354,200 330,200 316,172 300,150'), '#66695a', 0.5, 8);
      fleck(c, P('300,232 340,230 376,226 372,236 300,238'), '#6a6d5e', 0.6, 3);
    },
    0.35,
  );
  linie(c, P('314,99 324,107 335,121 351,148 369,178 383,205 385,213'), '#e6e9f0', 1.1, { bl: 0.2 });
  linie(c, P('385,213 382.6,222 375,229'), '#a9aca4', 0.9, { a: 0.6 });
  linie(c, P('214,99.4 240,96.4 264,94.6'), '#1a120f', 1.3, { a: 0.7, bl: 0.3 });
  linie(c, P('178,124 184,111 196,103'), '#c9d2d8', 1, { a: 0.6, bl: 0.4 });
  lampe(c, LAMPE1);
  lampe(c, LAMPE2);
  // Spiegelfuss: eckige schwarze Teile
  const hart = (p, col = '#0a0b0d') => {
    linie(c, p, '#a8a8b0', 1.2, { zu: true, rund: 0.1, a: 0.35, bl: 0.3 });
    fleck(c, p, col, 1, 0, 0.12);
  };
  hart(P('230.6,175.6 240,174.6 246.6,181 243.6,183.6 236,180.6'), '#121417');
  hart(P('260,202 267,201.6 274,207.6 272,211 266,210'), '#121417');
  hart(P('222,192 230,187.6 238,187 241,197 233,201 227,198'), '#0a0e1c');
  hart(P('234,186 244,183.6 253,183 264,189 268.4,200 262,203 252,202.4 240,197.6 236,193'), '#121319');
  fleck(c, P('240,189 254,187 262,193 258,199 246,197'), '#1c1c26', 0.9, 1.4);
};

// Halter der Blende: weisser Clip unten, grosser weisser Clip der oberen Leiste
export const halter = (c, t) => {
  // grosser Clip: nur im Bildfeld, wenn die Leiste ganz zu sehen ist
  const g = P('267,72 270,68.6 282,66.8 290,67.4 295,73 297,84 296,96 291,101.6 278,102.4 270,97');
  fleck(c, g, '#cfd3da', 1, 0, 0.3);
  drin(
    c,
    g,
    () => {
      fleck(c, P('262,62 282,60 282,86 262,88'), '#eceef0', 0.9, 3);
      fleck(c, P('264,90 300,87 300,106 264,106'), '#808a88', 1, 0.8, 0.1);
      fleck(c, P('268,86 296,83 296,91 268,93'), '#aab4b6', 0.7, 1.4);
    },
    0.3,
  );
  linie(c, g, '#f2f4f8', 0.8, { zu: true, rund: 0.3, a: 0.35, bl: 0.3 });
  // kleiner Clip
  const k = P('373,233 377.6,227.4 386,225.6 391,232 390.4,239 384.6,242.4 374,240.4');
  linie(c, k, '#1a0c0e', 1.8, { zu: true, rund: 0.25, a: 0.8 });
  fleck(c, k, '#dfe1e8', 1, 0, 0.25);
  drin(
    c,
    k,
    () => {
      fleck(c, P('372,236 392,235 392,245 372,245'), '#8f9aa0', 0.8, 1.2, 0.1);
      fleck(c, P('376,226 386,224 387,231 377,232'), '#ffffff', 0.9, 1);
    },
    0.25,
  );
  const s = P('366,238 371,237 375,242 376.4,246 373,248 369,245.6');
  linie(c, s, '#240c0e', 1.6, { zu: true });
  fleck(c, s, '#e2cfcf', 1, 0, 0.3);
  fleck(c, P('371,240 373,240 374,243.6 372,243.6'), '#4a2420', 0.7, 0.4);
};

// ---------- Sonnenblende mit Warnaufkleber ----------
export const blende = (c) => {
  // Schatten rechts unter der Blende
  fleck(c, P('402,160 414,190 423,240 421,262 412,272 396,274 380,271 402,262 412,240'), '#050609', 0.9, 2);
  teil(c, 'blende', { rund: 0.3 });
  drin(
    c,
    T.blende.p,
    () => {
      fleck(c, P('150,122 384,121 396,132 384,135.5 150,135.5'), '#d6dbe0', 0.95, 2, 0.2);
      linie(c, P('386,126 398,140 404,168 412,210 417,244 412,264'), '#c4c4cc', 7, { bl: 3, a: 0.5 });
      linie(c, P('150,247.4 250,250.4 327,253 337,263.4 392,268'), '#c8c9bb', 1.2, { a: 0.7, rund: 0.1 });
    },
    0.3,
  );
  linie(c, P('150,124 300,123.6 380,123.2 391,127 399,137 403,150 410,190 418,240'), '#ffffff', 1.2);
  linie(c, P('418,240 418,254 415,264 407,269'), '#d9d9de', 1, { a: 0.8 });
  // weiche Naht im Bezug
  linie(c, P('275,153 284,166 296,186 312,218 326,249'), '#b6b89f', 1.4, { a: 0.5, bl: 0.6 });
  linie(c, P('277,153 286,166 298,187 314,219'), '#83846f', 0.8, { a: 0.3, bl: 0.4 });
  // Aufkleber
  const feld = P('319,182 330,181.5 374,181 380,186 395,231 391,234.5 343,234 337,230 328,212');
  fleck(c, feld, '#a9ad8e', 1, 0.5, 0.2);
  linie(c, P('317,184 325,206 331,218 339,231 345,233.6 390,234.4 393,231 380,187 374,181.6'), '#d2d5bb', 1.4);
  teil(c, 'schildfeld', { rund: 0.05 });
  flaeche(
    c,
    {
      p: P('321,183 333,185.5 357,232.5 342,232.5'),
      f: [
        [325, 188, '#8a8636'],
        [332, 198, '#7d7a18'],
        [340, 214, '#85800f'],
        [350, 229, '#9a9318'],
      ],
    },
    { rund: 0.05 },
  );
  // verwaschene Schrift auf dem Gelbfeld
  const dk = '#171a08';
  for (const [s, w] of [
    ['327,190 333,190.5', 1.8],
    ['330,190.5 332,196 328.6,195', 1.6],
    ['334,189 336,193', 1.5],
    ['331,199.6 337,196.6', 2],
    ['333,203 339,200', 1.6],
    ['332,199 335,206', 1.6],
    ['336,205.6 341,203.6', 2],
    ['337,209.6 342.6,207.6', 1.7],
    ['336.6,205 339.6,212', 1.5],
    ['340,213 344,211.6', 1.8],
  ])
    linie(c, P(s), dk, w, { a: 0.92, bl: 0.25 });
  linie(c, P('333.4,186 345,208 357,232.4'), '#5d5f22', 0.9, { a: 0.8 });
  // Verbotszeichen
  c.save();
  c.translate(358.6, 195.4);
  c.rotate(0.2);
  c.beginPath();
  c.ellipse(0, 0, 12.6, 8.6, 0, 0, 7);
  c.fillStyle = '#a5987c';
  c.fill();
  c.strokeStyle = '#1c100c';
  c.lineWidth = 1.7;
  c.stroke();
  c.fillStyle = '#1f0c0a';
  c.fillRect(-9.4, -4.8, 6.6, 4.6);
  c.fillRect(-2, -3.6, 7.4, 6.6);
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(-10, -4.4);
  c.lineTo(10.4, 5);
  c.stroke();
  c.restore();
  // Textspalten: nur noch unruhige Striche
  const r = rng(41);
  [
    ['347,206 357.6,231', 2.2, 0],
    ['352.6,206 359.6,218', 1.8, 1],
    ['358.4,206 367,225', 1.8, 1],
    ['364,206 374,225', 1.8, 1],
    ['370,206 377.6,218', 1.8, 1],
  ].forEach(([s, w, z]) => linie(c, P(s), dk, w, { a: 0.8, strich: z ? [2.4 + r() * 2, 1.1 + r()] : undefined, bl: 0.45, kappe: 'butt' }));
  // Rahmen, vom Clip unterbrochen, unten verblasst
  linie(c, P('316.6,179.6 314.6,183.6 319,194 324.6,204.6'), '#20221a', 1.4, { bl: 0.2 });
  linie(c, P('383,194 380,185 377,181.4 372,179.8'), '#23251c', 1.3, { rund: 0.35, bl: 0.2 });
  linie(c, P('383,194 388.6,214 394,231.6'), '#23251c', 1.2, { rund: 0.35, bl: 0.2 });
  linie(c, P('328,214 335,227.6 341,233.4 351,235 391,235.6 394,231.6'), '#5a5c42', 1.4, { rund: 0.35, bl: 0.4 });
  fleck(c, P('321,206 328,205.4 333,213 331,216.4 324,214.4'), '#74745f', 1, 0.5, 0.2);
  linie(c, P('321,206 324,214.4 331,216.4'), '#bfc1a8', 0.8, { a: 0.8 });
};

// ---------- Innenspiegel ----------
export const spiegel = (c) => {
  // helles Gehaeuse, darin das dunkle Glas
  const p = P(
    '138,148 150,145 160,146 172,153 200,169 232,188.6 252,199.6 270,214 280,223 283.8,231 283,244 276,257.6 262,264.6 250,266 238,263 228,259 200,246 170,232 130,211 117,203 112,196 113,184 116,170 124,157',
  );
  c.save();
  kurve(c, p, true, 0.25);
  c.clip();
  flaeche(c, { p: P('90,130 300,130 300,290 90,290'), f: T.spiegel.f }, { rund: 0 });
  // tiefe Mitte unten, blauer Schimmer nach rechts oben
  fleck(c, P('128,190 170,196 230,232 250,262 214,246 150,216 126,208'), '#040309', 0.75, 8);
  fleck(c, P('170,160 210,182 262,216 278,238 240,226 190,196'), '#0a1a38', 0.4, 9);
  fleck(c, P('112,196 112,150 138,146 128,160 120,178 121,196'), '#0c0f4a', 0.9, 1.6);
  fleck(c, P('118,162 124,152 136,150 128,158 121,167'), '#4a6fd4', 0.9, 1.8);
  c.restore();
  // Innenkante links doppelt, helle Unterkante, dunkler Rand
  linie(c, P('119,166 116,175 115.4,188'), '#7f86cc', 1.2, { rund: 0.4, a: 0.8, bl: 0.4 });
  linie(c, P('132,157 124,168 120,180 120,190 124,198'), '#7a80c4', 1.3, { rund: 0.4, a: 0.85, bl: 0.4 });
  linie(c, P('113,198 118,204.6 130,212 170,233 200,247 232,261.6'), '#07080c', 1.6, { bl: 0.3 });
  linie(c, P('112,201 118,207 130,214.4 170,235.4 200,249.4 230,263'), '#c2c6c2', 1.1, { a: 0.35, bl: 0.4 });
  linie(c, P('150,143.6 162,144.6 174,152 202,168 232,186.6'), '#b9bcb4', 0.9, { a: 0.3, bl: 0.4 });
  linie(c, P('285.4,232 286,238 284.8,244'), '#d4dade', 1.4, { a: 0.5, bl: 0.8 });
};
