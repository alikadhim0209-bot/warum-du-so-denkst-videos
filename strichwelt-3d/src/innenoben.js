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
  teil(c, 'glasleiste', { rund: 0.12, plus: 1 });
  teil(c, 'silber', { rund: 0.12, plus: 0.6 });
  // Glasunterkante: dunkle Dichtung, helle Kante, brauner Schattenstreif
  teil(c, 'glasunten2', { rund: 0.2 });
  teil(c, 'glasunten', { rund: 0.12 });
  linie(c, P('60,164.4 120,160.4 184,157.4'), '#1d3c78', 0.8, { a: 0.7 });
  linie(c, P('74,178 128,174.6 180,170'), '#f3f1ea', 1.3, { kappe: 'butt' });
  linie(c, P('90,175 130,172.6 178,168.6'), '#14141a', 1.2, { a: 0.75 });
  // Lichtsaum am Glasrand, dunkler Falz an der Aussenkante
  linie(c, P('-90,-230 35,-32 93,45 136,96 162,124'), '#c9dcd6', 1, { rund: 0.1, a: 0.85 });
  linie(c, P('-62,-230 50,-75 112,45 150,100 168,131'), '#23251d', 0.8, { rund: 0.1, a: 0.5 });
  linie(c, P('-40,-230 60,-60 120,46 166,107 198,142 217,170'), '#22251f', 1.5, { rund: 0.15 });
  linie(c, P('184,156 183,164 178,170'), '#e8ecf4', 1, { a: 0.8 });
  // linke Leiste
  teil(c, 'dachlinks', { rund: 0.1 });
  linie(c, P('-300,-52 24,145 80,187'), '#7d8894', 3, { rund: 0.05, a: 0.55, bl: 0.7 });
  linie(c, P('-300,-60 25,140 78,182'), '#fbfbff', 1.7, { rund: 0.05 });
  linie(c, P('-300,199 20,191.5 84,188.5'), '#5a5b40', 3, { rund: 0.1, kappe: 'butt' });
  linie(c, P('-300,196.6 20,189.4 80,187'), '#2c2e20', 0.8, { rund: 0.1, a: 0.7 });
};

// ---------- Lampenleiste ----------
const LAMPE1 = [
  P('226,135 232,132 262,128 283,126.5 290,131 301,149 312,168 300,172 270,174.5 257,171 245,158'),
  P('240,147 246,139.5 262,137 280,137.5 292,144 302,161 298,168 282,171.5 268,171 254,162'),
];
const LAMPE2 = [
  P('286,206 290,203 312,201 336,200 343,207 353,224 346,228 325,229.5 308,227 297,215'),
  P('295,211 300,206.5 315,205 329,206.5 338,214 345,223 340,227 325,229 312,226 302,218'),
];
const lampe = (c, [rand, glas]) => {
  fleck(c, rand, '#080a08', 1, 0, 0.1);
  linie(c, rand, '#a4a69c', 0.9, { zu: true, rund: 0.1, a: 0.5 });
  fleck(c, rand, '#080a08', 1, 0, 0.1);
  drin(
    c,
    glas,
    () => {
      fleck(c, glas, '#a3a99e', 1, 0, 0.3);
      fleck(
        c,
        glas.map(([x, y]) => [x - 26, y - 8]),
        '#b0adae',
        0.8,
        4,
      );
      fleck(
        c,
        glas.map(([x, y]) => [x + 30, y + 8]),
        '#a4b19f',
        0.8,
        5,
      );
    },
    0.3,
  );
  linie(c, glas, '#e6eae2', 0.9, { zu: true, a: 0.75, rund: 0.3 });
};
export const lampen = (c) => {
  // rotes Feld und dunkler Saum neben der Leiste
  fleck(c, P('224,-40 330,-40 330,60 262,80 244,76 242,40'), '#2c0208', 1, 0.4, 0.1);
  fleck(c, P('262,-40 330,-40 344,92 314,74 296,40'), '#16181d', 1, 5, 0.2);
  teil(c, 'lampenrot', { rund: 0.12 });
  linie(c, P('322,234 372,231.4'), '#0e0203', 1.4);
  // Kante der Leiste oben links (zweite Lampenleiste davor)
  fleck(c, P('228,-30 236,4 243,24 246,46 244,62 234,77 218,80 218,-30'), '#7c7d69', 1, 0, 0.3);
  linie(c, P('228,-30 236,4 243,24 246,46'), '#dcdcd6', 1.2);
  linie(c, P('246,48 244,62 234,77 212,81'), '#1b1512', 1.3);
  teil(c, 'lampe', { rund: 0.35 });
  drin(
    c,
    T.lampe.p,
    () => {
      // breiter weicher Lichtstreif am rechten Rand
      linie(c, P('312,82 332,108 350,140 368,172 380,196 381,218'), '#b9b9c4', 7, { bl: 3.4, a: 0.45 });
      fleck(c, P('296,112 330,120 352,160 356,196 330,196 316,168 300,140'), '#75775c', 0.5, 8);
      fleck(c, P('204,132 222,134 246,164 236,170 214,158'), '#6d6c62', 0.55, 4);
    },
    0.35,
  );
  linie(c, P('316,83 332,103 348,132 366,165 380,193 383.6,207'), '#ffffff', 1.1);
  linie(c, P('383.6,207 381,220 374,229'), '#d6d6d4', 0.9, { a: 0.7 });
  linie(c, P('205,84 240,77.4 262,75'), '#1a120f', 1.4, { a: 0.8 });
  linie(c, P('178,122 180,108 187,95 198,86'), '#dfe2da', 0.8, { a: 0.6 });
  lampe(c, LAMPE1);
  lampe(c, LAMPE2);
  // Spiegelfuss: eckige schwarze Teile mit Lichtsaum, daneben ein schmaler grauer Schatten der Klebeflaeche
  fleck(c, P('237,203 245,196.5 256,201 270,214 284,232 276,232 258,217'), '#a3a29e', 0.95, 0.5, 0.15);
  linie(c, P('237,203 245,196.5 256,201'), '#c9c9cc', 1, { a: 0.9 });
  const hart = (p, col = '#0a0b0d') => {
    linie(c, p, '#b4b4b8', 1.6, { zu: true, rund: 0.1, a: 0.55 });
    fleck(c, p, col, 1, 0, 0.12);
  };
  hart(P('232,170 238,168.5 244,172 249,179 244,181.5 237,178'));
  hart(P('260,202 268,201.5 275,207 273,210 265,209.5'));
  hart(P('220,192 230,184.5 240,183 246,192 233,201 226,199'), '#0a0e1c');
  hart(P('236,184 245,181.5 257,182 264,187 268,198 262,201 250,199 241,194 237,190'));
  fleck(c, P('240,186 254,185 262,192 258,197 246,194'), '#15171c', 0.9, 1.4);
};

// Halter der Blende: weisser Clip unten, grosser weisser Clip der oberen Leiste
export const halter = (c, t) => {
  const spaet = t > 1.12;
  // grosser Clip: nur im Bildfeld, wenn die Leiste ganz zu sehen ist
  const g = P('266,46 270,42 282,41 290,43 295,51 296,66 294,78 288,81.5 274,82 268,76');
  fleck(c, g, '#cfd3da', 1, 0, 0.3);
  drin(
    c,
    g,
    () => {
      fleck(c, P('262,40 280,38 280,62 262,64'), '#f4f4f6', 0.9, 3);
      fleck(c, P('264,67 298,64 298,86 264,86'), '#9aa49c', 1, 0.8, 0.1);
      fleck(c, P('270,69 292,67 292,74 270,75'), '#b6beb8', 0.7, 1.4);
    },
    0.3,
  );
  linie(c, g, '#fbfbff', 0.9, { zu: true, rund: 0.3, a: 0.8 });
  // kleiner Clip
  const k = spaet
    ? P('379,221 382,218 388,218 390,223 388,238 384,241 372,241 376,232')
    : P('375,231 379,226 387,225.5 391,231 391,240 387,242 376,241.6');
  linie(c, k, '#1a0c0e', 1.8, { zu: true, rund: 0.25, a: 0.8 });
  fleck(c, k, '#dfe1e8', 1, 0, 0.25);
  drin(
    c,
    k,
    () => {
      fleck(c, P('372,235 392,234 392,244 372,244'), '#8f9aa0', 0.8, 1.2, 0.1);
      fleck(c, P('376,226 386,224 387,231 377,232'), '#ffffff', 0.9, 1);
    },
    0.25,
  );
  const s = spaet ? P('367,233 371,232 375,235 377,241 371,241 367,238') : P('367,236 371,235.6 374,239 375,243.5 371,244 368,240');
  linie(c, s, '#240c0e', 1.6, { zu: true });
  fleck(c, s, '#e2cfcf', 1, 0, 0.3);
  fleck(c, P('370,238 373,238 373,241 371,241'), '#4a2420', 0.7, 0.4);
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
      fleck(c, P('150,122 384,121 396,132 384,135.5 150,135.5'), '#dadbe8', 0.95, 1.7, 0.2);
      linie(c, P('386,126 398,140 404,168 412,210 417,244 412,264'), '#c4c4cc', 7, { bl: 3, a: 0.5 });
      linie(c, P('150,247.4 250,250.4 327,253 337,263.4 392,268'), '#c8c9bb', 1.2, { a: 0.7, rund: 0.1 });
    },
    0.3,
  );
  linie(c, P('150,124 300,123.6 380,123.2 391,127 399,137 403,150 410,190 418,240'), '#ffffff', 1.2);
  linie(c, P('418,240 418,254 415,264 407,269'), '#d9d9de', 1, { a: 0.8 });
  // weiche Naht im Bezug
  linie(c, P('284,166 291,178 302,204 316,232 326,244'), '#c6c8b0', 1, { a: 0.55 });
  linie(c, P('286,166 293,178 304,204'), '#83846f', 0.7, { a: 0.4 });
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
    ['347,207 357,231', 1.9],
    ['353,207 357,217', 1.7],
    ['360,206.6 368,225', 1.6],
    ['366,206.6 373,224.6', 1.6],
    ['370.6,206.4 374.6,214', 1.6],
    ['374,216.6 377.6,226', 1.5],
  ].forEach(([s, w]) => linie(c, P(s), dk, w, { a: 0.85, strich: [2.4 + r() * 2, 1.3 + r()], bl: 0.25, kappe: 'butt' }));
  // Rahmen, vom Clip unterbrochen
  linie(c, P('316.6,179 314.6,183 319,194 324,205'), '#14160c', 1.6);
  linie(c, P('330,217 336.6,230 343,235.4 391,236.4 395,232 388,208 381,186 377,181 372,179.4'), '#14160c', 1.6, { rund: 0.35 });
  fleck(c, P('321,206 328,205.4 333,213 331,216.4 324,214.4'), '#74745f', 1, 0.5, 0.2);
  linie(c, P('321,206 324,214.4 331,216.4'), '#bfc1a8', 0.8, { a: 0.8 });
};

// ---------- Innenspiegel ----------
export const spiegel = (c) => {
  // blaues Glas links hinter dem Gehaeuse
  const glas = P('106,163 109,150 116,144 124,143 114,156 112,176 117,198 124,207 112,200 106,184');
  fleck(c, glas, '#0a0c62', 1, 0, 0.3);
  drin(
    c,
    glas,
    () => {
      fleck(c, P('104,148 114,142 116,156 108,172'), '#2434b8', 0.85, 2.2);
      fleck(c, P('112,142 126,141 118,150 112,152'), '#3f63d8', 0.8, 1.2);
    },
    0.3,
  );
  linie(c, P('107,178 110,196 118,206'), '#05060c', 2);
  linie(c, P('110,152 107.6,164 109,184 114,197'), '#8f9adf', 0.9, { a: 0.8 });
  const p = P(
    '119,146 128,142 140,141.4 148,144.6 180,161 215,181 246,199.6 270,214 283,226 287.4,238 286,258 279,268 264,272.6 248,268.6 214,250 170,229 128,208.6 117,199 113,184 114,160',
  );
  c.save();
  kurve(c, p, true, 0.25);
  c.clip();
  flaeche(c, { p: P('90,130 300,130 300,290 90,290'), f: T.spiegel.f }, { rund: 0 });
  // tiefe Mitte unten, blauer Schimmer entlang der Oberkante
  fleck(c, P('128,196 170,200 230,236 250,262 214,246 150,216'), '#010106', 0.6, 8);
  fleck(c, P('150,150 210,184 262,216 276,232 240,214 180,180'), '#06215c', 0.4, 8);
  c.restore();
  // Innenkante links, helle Unterkante, dunkler Rand
  linie(c, P('124,147 117.6,158 116,176 117.6,190 126,200'), '#8a93d6', 1.3, { rund: 0.4, a: 0.95 });
  linie(c, P('119,196 128,208 170,229 214,250 246,267'), '#020308', 1.6);
  linie(c, P('126,209.6 170,230.6 214,251.6 250,270.4'), '#c3c8d6', 0.9, { a: 0.85 });
  linie(c, P('150,218 176,231 206,246 217,252.6'), '#3f4658', 0.9, { a: 0.7 });
  linie(c, P('148,144.6 180,161 215,181 246,199.6 270,214 283,226'), '#c9cac4', 0.7, { a: 0.55 });
  linie(c, P('284,226 288,238 286.4,258'), '#c9cbd6', 0.8, { a: 0.7 });
};
