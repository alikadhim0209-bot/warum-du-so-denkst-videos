// figur_mira.js – MIRA HALL (12), Juros große Schwester, eigene Figur für Ani.Verse (Stil 3 Comic).
// Merkmale: rundes Kindergesicht, kleines Kinn, große honigfarbene Augen, eine Braue hochgezogen · kastanienrote Haare mit
// Seitenscheitel, langer Zopf über der Schulter mit gelbem Band (Gelb wie Juros Schal) · Messing-Schutzbrille im Haar ·
// Muttermal unter dem Auge, Rußfleck auf der Wange, Grübchen, Sommersprossen (Familie), Brandnarbe am Unterarm ·
// hellblaue Leinenbluse, moosgrüner Rock, Gießerschürze aus Leder mit Bronzespritzern und kleiner Stimmgabel in der Tasche ·
// zu großer Gießerhandschuh mit Hammer · hält ein Glöckchen ans Ohr (hört am Ton, ob du lügst).
// Gleiche Maße wie figur_juro.js: gleiches x/y/s = gleicher Boden (y + 384*s) und richtiges Größenverhältnis.
import { THREE, teil as teil0, linie, oval, gruppe } from './form2d.js';
import { finger, praegung } from './figur_juro.js';

export const FARBEN = { haut: '#F0C49C', hautS: '#CF9870', hautL: '#8A4A2C', haar: '#8E3D24', haarS: '#5E2617', haarL: '#D98450', auge: '#C98A2C', bluse: '#D3E0E0', bluseS: '#9FB4B8', rock: '#66803F', rockS: '#435829',
  leder: '#8C5630', lederS: '#613819', handschuh: '#B98A52', handschuhS: '#835A2E', band: '#E5AC34', bandS: '#B47C1E', messing: '#DDA944', messingS: '#A06F22', strumpf: '#4F5C68', strumpfS: '#37414B', stiefel: '#4A2E22', holz: '#B98B58' };
const F = FARBEN, KW = 4.4;

/** ebene: Grundebene. Stehen zwei Figuren im Bild, bekommt die vordere die höhere (z. B. 100). */
export function erstelleMira(eltern, { x = 540, y = 1050, s = 2, ebene: E0 = 0 } = {}) {
  const teil = (gr, p, o) => teil0(gr, p, { ...o, ebene: E0 + (o.ebene ?? 1) });
  const frei = (gr, e) => ({ gr, ebene: E0 + e });
  const fig = { g: gruppe(eltern, x, y, s) }, g = fig.g;
  teil(g, oval(0, 384, 92, 9), { fertig: true, farbe: '#000000', ebene: .1, kontur: 0 }); g.children.at(-1).material.opacity = .16;
  const r = fig.rumpf = gruppe(g);

  // --- Beine: Knie frei, Wollstrümpfe (einer rutscht), Stiefel mit Holzsohle
  const bein = sx => {
    const b = gruppe(g, sx * 21, 0), X = v => sx * v, tief = sx > 0 ? 24 : 0;
    const T = teil(b, [[X(-13), 170, 1], [X(14), 170, 1], [X(14), 215], [X(13), 240], [X(12.5), 262], [X(13), 300, 1], [X(-9), 300, 1], [X(-11), 262], [X(-12), 238], [X(-12), 215]], { farbe: F.haut, ebene: 2, kontur: KW, schatten: [6, 1], schattenFarbe: F.hautS });
    linie(T, [[X(-6), 240], [X(1), 244], [X(8), 239]], { b: 1.8, farbe: F.hautL }); linie(T, [[X(-7), 226], [X(-5), 233]], { b: 1.5, farbe: F.hautL });
    if (sx < 0) { // Pflaster am Knie
      const P = teil(b, [[-9, 225, 1], [9, 230, 1], [7, 238, 1], [-11, 233, 1]], { farbe: '#E9D3AE', ebene: 3, kontur: 1.8 }); linie(P, [[-3, 225], [-5, 236]], { b: 1.1, farbe: '#B08D5E' }); linie(P, [[4, 227], [2, 238]], { b: 1.1, farbe: '#B08D5E' });
    }
    const S = teil(b, [[X(-13), 252 + tief, 1], [X(15), 250 + tief, 1], [X(17), 280], [X(14), 312], [X(12), 336, 1], [X(-9), 336, 1], [X(-10), 310], [X(-13), 278]], { farbe: F.strumpf, ebene: 4, kontur: KW, schatten: [7, 1], schattenFarbe: F.strumpfS, schraffur: [10, 1], schraffAbstand: 5, schraffBreite: 1.2, randlicht: '#8A98A5' });
    for (const q of [-5, 1, 7]) linie(S, [[X(q), 262 + tief], [X(q + .6), 296], [X(q - .5), 330]], { b: 1.1, farbe: '#2A323A' });
    if (tief) for (const yy of [286, 293, 301]) linie(S, [[-14, yy - 2], [0, yy + 3], [18, yy - 2]], { b: 2 });
    teil(b, [[X(-15), 249 + tief, 1], [X(17), 247 + tief, 1], [X(17.5), 257 + tief, 1], [X(-15), 259 + tief, 1]], { farbe: F.strumpf, ebene: 5, kontur: 3, schatten: [2, 4], schattenFarbe: F.strumpfS });
    const B = teil(b, [[X(-13), 314, 1], [X(16), 312, 1], [X(15), 334], [X(24), 348], [X(33), 358], [X(34), 374, 1], [X(-13), 374, 1], [X(-14), 350], [X(-12), 334]], { farbe: F.stiefel, ebene: 6, kontur: KW, schatten: [6, 3], schattenFarbe: '#301C14', randlicht: '#A67C62', randBreite: 1.8 });
    linie(B, [[X(14), 344], [X(22), 351], [X(26), 372]], { b: 2 });
    for (let i = 0; i < 3; i++) { const yy = 322 + i * 9; linie(B, [[X(-1), yy], [X(11), yy + 5]], { b: 2, farbe: '#E3CDA2', spitz: 0 }); linie(B, [[X(11), yy], [X(-1), yy + 5]], { b: 2, farbe: '#E3CDA2', spitz: 0 }); }
    const O = teil(b, [[X(-15), 373, 1], [X(36), 373, 1], [X(35), 384, 1], [X(-14), 384, 1]], { farbe: F.holz, ebene: 7, kontur: 3.4, schatten: [2, 5] }); linie(O, [[X(-10), 378], [X(10), 379], [X(30), 377]], { b: 1.2, farbe: '#75512C' });
    return b;
  };
  fig.beinL = bein(-1); fig.beinR = bein(1);

  // --- Rock
  const ro = fig.rock = gruppe(r, 0, 38);
  const R0 = teil(ro, [[-36, 0, 1], [36, 0, 1], [50, 50], [62, 110], [73, 164, 1], [52, 173], [32, 168], [8, 176], [-18, 169], [-44, 174], [-73, 164, 1], [-62, 110], [-50, 50]], { farbe: F.rock, ebene: 9, kontur: KW, schatten: [11, 3], schattenFarbe: F.rockS, schraffur: [18, 4], schraffAbstand: 5.5, schraffBreite: 1.4 });
  for (const p of [[[-34, 12], [-46, 80], [-58, 150]], [[-46, 60], [-50, 110], [-48, 160]], [[34, 12], [44, 80], [50, 158]], [[46, 60], [56, 110], [62, 150]]]) linie(R0, p, { b: 2.3 });
  linie(R0, [[-72, 153], [-44, 162], [-18, 157], [8, 164], [32, 156], [52, 161], [73, 153]], { b: 3, farbe: F.band, spitz: 0 });
  linie(R0, [[-34, 8], [-52, 78], [-64, 132]], { b: 2.6, farbe: '#A3BC72' });

  // --- Hals und Bluse
  const HA = teil(r, [[-14, -124, 1], [14, -124, 1], [15, -98], [28, -86, 1], [0, -40, 1], [-28, -86, 1], [-15, -98]], { farbe: F.haut, ebene: 11, kontur: KW, flecken: [{ p: [[-20, -124, 1], [20, -124, 1], [18, -98], [0, -90], [-14, -100]], farbe: F.hautS }] });
  linie(HA, [[-4, -80], [-14, -85]], { b: 1.8, farbe: F.hautL }); linie(HA, [[4, -80], [14, -85]], { b: 1.8, farbe: F.hautL });
  const BL = teil(r, [[-24, -93, 1], [0, -46, 1], [24, -93, 1], [46, -80], [50, -62], [42, -20], [38, 20], [40, 46, 1], [-40, 46, 1], [-38, 20], [-42, -20], [-50, -62], [-46, -80]], { farbe: F.bluse, ebene: 13, kontur: KW, schatten: [8, 3], schattenFarbe: F.bluseS, schraffur: [12, 3], schraffAbstand: 5.5, schraffBreite: 1.2 });
  for (const p of [[[36, -52], [28, -40]], [[40, -20], [31, -12]], [[38, 10], [31, 16]], [[-37, 8], [-31, 16]], [[-40, -44], [-32, -34]]]) linie(BL, p, { b: 1.9, farbe: '#4F666B' });

  // --- Gießerschürze
  const sc = fig.schuerze = gruppe(r, 0, 38);
  for (const q of [-1, 1]) { const T = teil(r, [[q * 18, -52, 1], [q * 26, -52, 1], [q * 27, -90, 1], [q * 19, -90, 1]], { farbe: F.leder, ebene: 15, kontur: 3, schatten: [3, 0], schattenFarbe: F.lederS }); linie(T, [[q * 22.5, -54], [q * 23, -88]], { b: 1, farbe: '#E3BD87', spitz: 0 }); }
  const A = teil(sc, [[-27, -96, 1], [0, -92], [27, -96, 1], [30, -50], [35, 2], [44, 60], [50, 122], [42, 136], [0, 140], [-42, 136], [-50, 122], [-44, 60], [-35, 2], [-30, -50]], { farbe: F.leder, ebene: 17, kontur: KW, schatten: [9, 5], schattenFarbe: F.lederS, schraffur: [14, 8], schraffAbstand: 5.5, schraffBreite: 1.4,
    flecken: [{ p: [[-34, 88], [-24, 80], [-14, 88], [-16, 104], [-28, 108]], farbe: '#4B2912', alpha: .45 }, { p: [[10, -78], [20, -82], [24, -70], [14, -64]], farbe: '#4B2912', alpha: .4 }] });
  linie(A, [[-23, -91], [0, -87], [23, -91]], { b: 1.4, farbe: '#E3BD87', spitz: 0 }); linie(A, [[-23, -90], [-26, -50], [-31, 2], [-40, 60], [-45, 120], [-38, 131], [0, 135], [38, 131], [45, 120]], { b: 1.4, farbe: '#E3BD87', spitz: 0 });
  linie(A, [[-19, -76], [-21, -50], [-24, -20]], { b: 2.6, farbe: '#C98D59' }); linie(A, [[-32, 40], [-37, 74]], { b: 2.6, farbe: '#C98D59' });
  for (const q of [-1, 1]) teil(sc, oval(q * 22, -87, 3.4, 3.4, 0, 18), { fertig: true, farbe: F.messing, ebene: 18, kontur: 1.8 });
  for (const [a, b, c] of [[-4, -62, 2.6], [3, -54, 1.7], [-12, -46, 1.9], [14, -36, 2.4], [8, -28, 1.5], [-32, 66, 2.2], [30, 118, 2.4], [22, 125, 1.6], [-14, 122, 2]]) teil(sc, oval(a, b, c, c * 1.25, 0, 14), { fertig: true, farbe: '#F0C25C', ebene: 18, kontur: 1.1, konturFarbe: '#4B2912' }); // erstarrte Bronzespritzer
  for (const p of [[[-24, 10], [-28, 40]], [[26, 12], [34, 48], [38, 90]], [[-6, 12], [-9, 28]]]) linie(A, p, { b: 2.1 });
  const G = teil(sc, [[-39, -6, 1], [0, -2], [39, -6, 1], [40, 8, 1], [0, 13], [-40, 8, 1]], { farbe: '#5B3520', ebene: 19, kontur: 3.4, schatten: [2, 5] }); linie(G, [[-37, -2], [0, 2], [37, -2]], { b: 1.2, farbe: '#D29A63' });
  teil(sc, oval(-2, 5, 9, 9), { fertig: true, farbe: F.messing, ebene: 20, kontur: 2.8, schatten: [3, 3], schattenFarbe: F.messingS }); teil(sc, oval(-2, 5, 4.4, 4.4), { fertig: true, farbe: '#5B3520', ebene: 21, kontur: 1.8 });
  // Tasche mit kleiner Stimmgabel und Pinsel, Markenzeichen eingeprägt
  const gb = teil(sc, [[15, 22, 1], [19, 22, 1], [19, 36], [21, 40], [23, 36], [23, 22, 1], [27, 22, 1], [27, 38], [23, 45], [23, 70, 1], [19, 70, 1], [19, 45], [15, 38]], { farbe: F.messing, ebene: 22, kontur: 2.6, schatten: [1.6, 0], schattenFarbe: F.messingS }); linie(gb, [[16.6, 24], [16.6, 37]], { b: 1, farbe: '#FFF3CB' });
  teil(sc, [[-5, 32, 1], [0, 31, 1], [0, 66, 1], [-5, 66, 1]], { farbe: F.holz, ebene: 22, kontur: 2.4, schatten: [2, 0] }); teil(sc, [[-6, 34, 1], [-7, 24], [-2, 14, 1], [2, 24], [1, 34, 1]], { farbe: '#E9DEC4', ebene: 23, kontur: 2.2, schatten: [2, 0] });
  const TA = teil(sc, [[-22, 50, 1], [33, 48, 1], [36, 88], [28, 97], [-18, 98], [-24, 90]], { farbe: '#9A6238', ebene: 24, kontur: 3.6, schatten: [5, 5], schattenFarbe: '#6E4120', schraffur: [7, 7], schraffAbstand: 4.6, schraffBreite: 1 });
  linie(TA, [[-22, 57], [6, 58], [34, 55]], { b: 1.3, farbe: '#E3BD87', spitz: 0 }); praegung(TA, 5.5, 77, 47, ['ani.verse', '22']);

  // --- Kragen mit Schnürung
  for (const q of [-1, 1]) { const K = teil(r, [[q * 5, -57, 1], [q * 20, -98, 1], [q * 34, -90], [q * 37, -76, 1], [q * 22, -64, 1]], { farbe: F.bluse, ebene: 26, kontur: 3.4, schatten: q > 0 ? [5, 3] : [2, 4], schattenFarbe: F.bluseS }); linie(K, [[q * 8, -62], [q * 22, -69], [q * 34, -78]], { b: 1.6, farbe: F.rock, spitz: .2 }); }

  // --- Arme
  const arm = q => {
    const a = gruppe(r, q * 42, -72), e = gruppe(a, 0, 62), h = gruppe(e, 0, 56), eb = q < 0 ? 30 : 34, X = v => q * v;
    const O = teil(a, q < 0 ? [[13, -4], [2, -16], [-12, -10], [-18, 8], [-19, 34], [-14, 58], [13, 58], [17, 36], [15, 12]] : [[-17, -14, 1], [6, -16], [13, -2], [16, 16], [19, 36], [14, 58], [-13, 58], [-17, 38], [-15, 14]], { farbe: F.bluse, ebene: q < 0 ? eb : 13, kontur: KW, schatten: q < 0 ? [8, 2] : [-3, 9], schattenFarbe: F.bluseS, schraffur: q < 0 ? [13, 3] : [-4, 15], schraffAbstand: 5.5, schraffBreite: 1.2 });
    for (const p of [[[X(-12), 52], [X(-9), 36], [X(-11), 24]], [[X(-2), 55], [X(0), 38]], [[X(9), 53], [X(10), 36], [X(14), 26]], ...(q < 0 ? [[[8, -4], [3, 8]], [[-7, -6], [-9, 6]]] : [[[16, -4], [9, 6], [7, 16]], [[14, 6], [10, 14]]])]) linie(O, p, { b: 1.9, farbe: '#4F666B' });
    const U = teil(e, [[X(-10), -8], [X(10), -8], [X(13), 10], [X(10.5), 30], [X(7), 50], [X(6.5), 60, 1], [X(-6.5), 60, 1], [X(-7), 48], [X(-11), 28], [X(-12), 8]], { farbe: F.haut, ebene: eb - 1, kontur: KW, schatten: q < 0 ? [5, 1] : [-5, -1], schattenFarbe: F.hautS });
    if (q > 0) { const N = teil(e, [[-5, 24], [2, 20], [6, 27], [3, 38], [-4, 36]], { farbe: '#D98468', ebene: eb - .4, kontur: 0 }); linie(N, [[-3, 27], [3, 25]], { b: 1.3, farbe: '#A64B35' }); linie(N, [[-2, 33], [4, 31]], { b: 1.3, farbe: '#A64B35' }); } // Brandnarbe
    else linie(U, [[-4, 8], [-3, 22]], { b: 1.5, farbe: F.hautL });
    const C = teil(e, [[X(-16), -11, 1], [X(17), -11, 1], [X(18), 3], [X(0), 7], [X(-17), 3]], { farbe: F.bluse, ebene: eb + 1, kontur: 3.6, schatten: q < 0 ? [5, 3] : [-3, -4], schattenFarbe: F.bluseS }); linie(C, [[X(-16), -3], [X(0), 1], [X(17), -3]], { b: 2.2, farbe: F.rock, spitz: 0 });
    return { a, e, h };
  };
  const L = arm(-1), R = arm(1); fig.armL = L; fig.armR = R;

  // Hand links im Bild: zu großer Gießerhandschuh umschließt den Hammer
  { const st = teil(L.e, [[-19, 20, 1], [0, 25], [19, 20, 1], [13, 46], [11, 62, 1], [-11, 62, 1], [-13, 46]], { farbe: F.handschuh, ebene: 32, kontur: KW, schatten: [7, 2], schattenFarbe: F.handschuhS, schraffur: [10, 2], schraffAbstand: 5, schraffBreite: 1.2 });
    linie(st, [[-17, 28], [0, 33], [17, 28]], { b: 1.4, farbe: '#F0D6A4', spitz: 0 }); linie(st, [[-8, 50], [2, 54], [10, 50]], { b: 1.8 });
    const h = fig.faust = gruppe(L.h, 0, 17); h.rotation.z = 1.18; const og = { farbe: F.handschuh, schattenFarbe: F.handschuhS };
    teil(h, [[-21, -13], [-8, -20], [8, -16], [9, 17], [-7, 21], [-21, 14]], { ...og, ebene: 33, kontur: 3.6, schatten: [2, 6] });
    const hm = fig.hammer = gruppe(h, 1, 0), S = teil(hm, [[-4.4, -40, 1], [4.4, -40, 1], [4, 58, 1], [-4, 58, 1]], { farbe: F.holz, ebene: 34, kontur: 3.4, schatten: [3, 0], schattenFarbe: '#875E33' }); linie(S, [[-1.6, 24], [-1.4, 50]], { b: 1, farbe: '#75512C' }); linie(S, [[1, -36], [1, -24]], { b: 1, farbe: '#75512C' });
    const K = teil(hm, [[-24, 47, 1], [-14, 47, 1], [-14, 51, 1], [7, 51, 1], [24, 58, 1], [24, 63, 1], [7, 70, 1], [-14, 70, 1], [-14, 74, 1], [-24, 74, 1]], { farbe: '#8E979E', ebene: 35, kontur: 3.6, schatten: [4, 5], schattenFarbe: '#59626A', schraffur: [6, 7], schraffAbstand: 4, schraffBreite: 1 }); linie(K, [[-12, 55], [6, 55]], { b: 1.8, farbe: '#E8EEF2' }); linie(K, [[-14, 50], [-14, 71]], { b: 1.8, spitz: 0 }); linie(K, [[7, 51], [7, 70]], { b: 1.6, spitz: 0 });
    for (let i = 0; i < 4; i++) { const yy = -14 + i * 9.4, T = teil(h, [[-11, yy - 4.8], [6, yy - 5], [13, yy - 3.4], [14.5, yy + .6], [12, yy + 4.6], [1, yy + 5], [-11, yy + 4.6]], { ...og, ebene: 37 + i * .001, kontur: 2.6, schatten: [1.4, 2.4] }); linie(T, [[1, yy - 3.4], [2, yy + 2.6]], { b: 1.2 }); }
    const D = teil(h, [[-14, -17], [-4, -27], [7, -27], [11, -21], [1, -17], [-7, -10]], { ...og, ebene: 39, kontur: 2.8, schatten: [1, 2.4] }); linie(D, [[-1, -24], [1, -19]], { b: 1.2 }); }

  // Hand rechts im Bild: hält das Glöckchen mit Daumen und Zeigefinger an der Schlaufe (Hand bleibt immer aufrecht)
  { const h = fig.griff = gruppe(R.h, 0, 0), H = F, eb = 42;
    for (const [a, b, l, w, d] of [[-1, -20, 19, 2.78, 5.8], [4, -19, 18, 3.02, 5.8], [8.6, -15, 15, 3.3, 5.2]]) finger(h, a, b, l, d, w, E0 + eb - 1, false, -.12, H);
    const P = teil(h, [[-6, 6, 1], [6.5, 6, 1], [11, -7], [10, -18], [2, -24], [-7, -22], [-10, -11]], { farbe: F.haut, ebene: eb, kontur: 3.2, schatten: [3, 2], schattenFarbe: F.hautS }); linie(P, [[1, -18], [-2, -9], [2, 0]], { b: 1.3, farbe: F.hautL }); linie(P, [[6, -17], [6, -12]], { b: 1.1, farbe: F.hautL });
    // Glöckchen
    const b = fig.glocke = gruppe(h, -21, -21);
    const ri = Array.from({ length: 21 }, (_, i) => { const a = i / 20 * 6.2832; return [Math.cos(a) * 4.6, 4 + Math.sin(a) * 6]; }); linie(frei(b, 43), ri, { b: 5, spitz: 0, stufe: 1 }); linie(frei(b, 43), ri, { b: 2.4, spitz: 0, farbe: F.messing, stufe: 2 });
    const kl = fig.kloeppel = gruppe(b, 0, 14); linie(frei(kl, 43), [[0, 0], [0, 26]], { b: 3, spitz: 0, stufe: 1 }); teil(kl, oval(0, 27, 4, 4), { fertig: true, farbe: F.messingS, ebene: 44, kontur: 2.6 });
    const B = teil(b, [[-4, 9, 1], [4, 9, 1], [10, 14], [12, 25], [17, 32], [17, 37], [0, 39], [-17, 37], [-17, 32], [-12, 25], [-10, 14]], { farbe: F.messing, ebene: 46, kontur: 3.6, schatten: [6, 2], schattenFarbe: F.messingS, schraffur: [9, 3], schraffAbstand: 4, schraffBreite: 1 });
    linie(B, [[-12, 27], [0, 29.5], [12, 27]], { b: 1.5, farbe: '#6B4511', spitz: 0 }); linie(B, [[-10, 18], [0, 20], [10, 18]], { b: 1.5, farbe: '#6B4511', spitz: 0 }); linie(B, [[-6, 13], [-8, 24]], { b: 2.4, farbe: '#FFF3CB' });
    finger(h, -5, -19, 17, 6.2, 1.66, E0 + 48, false, -.1, H); finger(h, -6, -5, 17, 7, 2.2, E0 + 49, false, .1, H);
    // Klangbögen Richtung Ohr
    fig.klang = [24, 30].map(q => linie(frei(h, 50), Array.from({ length: 9 }, (_, i) => { const a = Math.PI - .55 + i / 8 * 1.1; return [-23 + Math.cos(a) * q, 8 + Math.sin(a) * q]; }), { b: 2.6, farbe: '#C4502C', spitz: .7 })); }

  // --- Zopf über der Schulter (Kette aus Gliedern, schwingt nach)
  fig.zopf = []; let z = gruppe(r, -31, -100); z.rotation.z = .06;
  for (let i = 0; i < 8; i++) {
    const k = 1 - i * .045, q = i % 2 ? 1 : -1, e = 28 + (i < 7 ? 0 : 0) - i * .0; fig.zopf.push(z);
    const T = teil(z, [[q * -6 * k, -4], [q * 8 * k, -7], [q * 15 * k, 4], [q * 10 * k, 17], [q * -4 * k, 24], [q * -13 * k, 16], [q * -11 * k, 3]], { farbe: F.haar, ebene: 52 + (8 - i) * 1, kontur: KW - .4, schatten: [5, 3], schattenFarbe: F.haarS });
    linie(T, [[q * 9 * k, -3], [q * 3 * k, 8], [q * -6 * k, 19]], { b: 1.7, farbe: '#4A1C10' }); linie(T, [[q * 12 * k, 4], [q * 6 * k, 13]], { b: 1.3, farbe: '#4A1C10' }); if (q < 0) linie(T, [[-8 * k, 0], [-10 * k, 7]], { b: 2.4, farbe: F.haarL });
    z = gruppe(z, 0, 15 * k + .5);
  }
  { // Haarspitze und gelbes Band
    fig.zopf.push(z); const Q = teil(z, [[-6, 0, 1], [6, 0, 1], [10, 14], [6, 27], [3, 38, 1], [0, 29], [-5, 35, 1], [-8, 20], [-9, 10]], { farbe: F.haar, ebene: 52, kontur: KW - .4, schatten: [4, 2], schattenFarbe: F.haarS }); linie(Q, [[1, 6], [2, 28]], { b: 1.6, farbe: '#4A1C10' });
    fig.band = [-1, 1].map(q => { const b = gruppe(z, q * 3, 2); const T = teil(b, [[0, -2, 1], [q * 8, 6], [q * 14, 20, 1], [q * 8, 18, 1], [q * 5, 23, 1], [0, 8]], { farbe: F.band, ebene: 61, kontur: 2.8, schatten: [2, 3], schattenFarbe: F.bandS }); linie(T, [[q * 2, 3], [q * 7, 14]], { b: 1.3, farbe: '#7C5210' }); return b; });
    for (const q of [-1, 1]) teil(z, [[0, 0], [q * 6, -7], [q * 15, -6], [q * 14, 4], [q * 6, 5]], { farbe: F.band, ebene: 62, kontur: 2.8, schatten: [2, 3], schattenFarbe: F.bandS });
    teil(z, [[-6, -4, 1], [6, -4, 1], [6, 5, 1], [-6, 5, 1]], { farbe: F.band, ebene: 63, kontur: 2.6, schatten: [2, 3], schattenFarbe: F.bandS });
  }

  fig.kopf = kopf(r, teil, frei);
  // --- Bewegung (Aufrufe wie bei Juro: pose, aktualisiere, kopf.lider/mund/blick/br)
  fig.pose = { aL: .2, eL: -.12, aR: -1.5, eR: -1.72, kopf: .07 };
  fig.laeuten = 1; // 0 = Glocke still, 1 = klingelt leise
  fig.aktualisiere = (t, wind = 1) => {
    const A = Math.sin(t * 2.0944), w = q => Math.sin(t * 3.1 - q) * .5 + Math.sin(t * 4.9 - q * 1.7) * .25;
    r.position.y = A * .9; ro.scale.x = 1 + A * .004;
    L.a.rotation.z = fig.pose.aL + A * .012; L.e.rotation.z = fig.pose.eL + A * .014; R.a.rotation.z = fig.pose.aR + A * .008; R.e.rotation.z = fig.pose.eR;
    fig.griff.rotation.z = -(R.a.rotation.z + R.e.rotation.z) - .06;
    const s1 = Math.sin(t * 9.4) * .2 * fig.laeuten; fig.glocke.rotation.z = .06 + s1; fig.kloeppel.rotation.z = Math.sin(t * 9.4 - 1.3) * .3 * fig.laeuten;
    fig.klang.forEach((m, i) => { const p = Math.sin(t * 9.4 - i * .9) * .5 + .5; m.material.opacity = fig.laeuten * (.35 + .65 * p); });
    fig.kopf.k.rotation.z = fig.pose.kopf + Math.sin(t * 1.1) * .016; fig.kopf.k.position.y = -100 + A * .6;
    fig.kopf.hh.rotation.z = w(.6) * .012 * wind; fig.kopf.los.forEach((q, i) => q.rotation.z = w(i * .9) * .05 * wind);
    fig.zopf.forEach((q, i) => q.rotation.z = (i ? 0 : .06) + w(i * .35) * .022 * wind); fig.band.forEach((q, i) => q.rotation.z = w(1 + i) * .16 * wind);
    sc.rotation.z = w(.8) * .008 * wind; ro.rotation.z = w(.4) * .012 * wind;
    const bl = (t + 1.1) % 3.7; fig.kopf.lider(bl > 2.9 && bl < 3.1 ? (Math.abs(bl - 3) < .045 ? 1 : .5) : 0);
  };
  fig.aktualisiere(0); return fig;
}

function kopf(eltern, teil, frei) {
  const k = gruppe(eltern, 0, -100, .265), w = 13, E = 70;
  const hh = gruppe(k); // Hinterkopf, läuft links in den Zopf
  const N = teil(hh, [[-146, -130], [-170, -210], [-180, -310], [-140, -420], [0, -480], [140, -420], [180, -310], [170, -200], [140, -100], [100, -40, 1], [-30, 6, 1], [-70, 44], [-124, 52], [-168, 20], [-180, -30], [-166, -84]], { farbe: F.haarS, ebene: E - 6, kontur: w });
  for (const p of [[[-150, -90], [-156, -20], [-120, 46]], [[-130, -60], [-124, 0], [-90, 44]]]) linie(N, p, { b: 5, farbe: '#3A150B' });
  for (const q of [-1, 1]) { // Ohren
    const T = teil(k, [[q * 140, -196], [q * 176, -216], [q * 197, -184], [q * 186, -136], [q * 162, -98], [q * 138, -104]], { farbe: F.haut, ebene: E - 2, kontur: w, schatten: q > 0 ? [14, 8] : [5, 10], schattenFarbe: F.hautS });
    linie(T, [[q * 158, -188], [q * 178, -188], [q * 176, -150], [q * 160, -128]], { b: 5, farbe: F.hautL }); linie(T, [[q * 156, -162], [q * 167, -154], [q * 158, -138]], { b: 4, farbe: F.hautL });
  }
  // Gesicht: rund, Pausbacken, kleines Kinn
  const G = teil(k, [[-30, 2], [0, 6], [30, 2], [92, -28], [142, -86], [160, -170], [156, -280], [116, -368], [0, -400], [-116, -368], [-156, -280], [-160, -170], [-142, -86], [-92, -28]], {
    farbe: F.haut, ebene: E, kontur: w, schraffur: [20, -10], schraffAbstand: 15, schraffBreite: 3.4, schraffWinkel: .85,
    flecken: [{ p: [[168, -260, 1], [138, -190], [134, -110], [98, -54], [44, -16], [0, -4], [60, 20, 1], [180, -50, 1]], farbe: F.hautS },
      { p: [[-170, -250, 1], [-138, -262], [-96, -318], [-44, -352], [20, -334], [92, -296], [140, -236], [170, -220, 1], [160, -420, 1], [-160, -420, 1]], farbe: F.hautS, alpha: .7 },
      { p: oval(-104, -92, 30, 17), farbe: '#E89B7C', alpha: .5 }, { p: oval(100, -92, 28, 17), farbe: '#D9876A', alpha: .5 }] });
  linie(G, [[84, -106], [108, -120], [136, -128]], { b: 11, farbe: '#3B302C', spitz: 1, stufe: 4 }); linie(G, [[100, -96], [118, -106], [134, -110]], { b: 7, farbe: '#3B302C', spitz: 1, stufe: 4 }); // Ruß
  for (const [x, y, q] of [[78, -94, 2.6], [90, -84, 2], [72, -106, 1.8]]) teil(k, oval(x, y, q, q, 0, 10), { fertig: true, farbe: '#3B302C', ebene: E, kontur: 0 });
  linie(G, [[-136, -138], [-128, -110], [-112, -86]], { b: 9, farbe: '#FFE3C8', spitz: .7, stufe: 4 });
  for (const [x, y, q] of [[-66, -112, 3.6], [-50, -102, 3], [-38, -114, 3.4], [-24, -122, 2.6], [30, -118, 3.4], [44, -106, 3], [58, -114, 3.4], [6, -126, 2.8]]) teil(k, oval(x, y, q, q * .85, 0, 12), { fertig: true, farbe: '#BE7448', ebene: E, kontur: 0 });
  teil(k, oval(-104, -124, 5.4, 5.4, 0, 16), { fertig: true, farbe: '#4A2416', ebene: E, kontur: 0 }); // Muttermal
  // Stupsnase
  linie(G, [[-15, -98], [-4, -90], [8, -90], [18, -99]], { b: 6 }); linie(G, [[-6, -118], [-2, -124], [8, -122]], { b: 4, farbe: F.hautL }); teil(k, [[6, -116, 1], [24, -102], [16, -92], [2, -92, 1]], { farbe: F.hautS, ebene: E, kontur: 0 });
  // Augen: groß, honigfarben; offen / halb / zu
  const zust = { offen: gruppe(k), halb: gruppe(k), zu: gruppe(k) }, iris = [];
  for (const q of [-1, 1]) {
    const x = q * 74, X = d => x + q * d;
    const A = teil(zust.offen, [[X(-38), -164, 1], [X(-20), -202], [X(12), -212], [X(44), -188, 1], [X(28), -152], [X(-8), -145]], { farbe: '#FBF8F1', ebene: E, kontur: 0, flecken: [{ p: [[X(-50), -176], [X(-18), -204], [X(16), -212], [X(50), -188], [X(50), -230], [X(-50), -230]], farbe: '#C3C6C8' }] });
    const ig = gruppe(zust.offen); iris.push(ig);
    const I = (p, farbe) => { teil(ig, p, { fertig: true, ebene: E, kontur: 0, farbe }); const m = ig.children.at(-1); Object.assign(m.material, { stencilWrite: true, stencilRef: A.ref, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp }); m.renderOrder = A.ebene * 1e6 + 6.5e5 + iris.length * 20 + ig.children.length; };
    I(oval(x + 2, -178, 27, 30), '#4A2A0C'); I(oval(x + 2, -177, 23, 26), F.auge); I(oval(x + 2, -167, 16, 13), '#F2C767'); I(oval(x + 2, -178, 11, 13), '#0b0b0d'); I(oval(x - 8, -189, 7.5, 8), '#ffffff'); I(oval(x + 10, -166, 3.6, 3.6), '#ffffff');
    const l = frei(zust.offen, E);
    linie(l, [[X(-42), -160], [X(-22), -202], [X(12), -215], [X(50), -188]], { b: 13, spitz: .75, stufe: 8 }); linie(l, [[X(38), -200], [X(62), -206]], { b: 7, stufe: 8 }); linie(l, [[X(30), -208], [X(50), -220]], { b: 6, stufe: 8 });
    linie(l, [[X(-16), -142], [X(8), -140], [X(28), -150]], { b: 4, farbe: F.hautL, stufe: 8 }); linie(l, [[X(-24), -222], [X(6), -231], [X(36), -219]], { b: 4, farbe: F.hautL, stufe: 8 });
    const h = frei(zust.halb, E), c = frei(zust.zu, E);
    teil(zust.halb, [[X(-34), -164, 1], [X(42), -174, 1], [X(24), -150], [X(-8), -145]], { farbe: '#FBF8F1', ebene: E, kontur: 0 }); teil(zust.halb, oval(x + 2, -162, 20, 13), { fertig: true, farbe: F.auge, ebene: E, kontur: 0 });
    linie(h, [[X(-40), -164], [X(-10), -178], [X(16), -180], [X(50), -176]], { b: 12, spitz: .75, stufe: 8 }); linie(c, [[X(-40), -164], [X(-12), -150], [X(16), -150], [X(50), -168]], { b: 12, spitz: .75, stufe: 8 }); linie(c, [[X(34), -156], [X(54), -152]], { b: 6, stufe: 8 });
    for (const o of [h, c]) linie(o, [[X(-22), -212], [X(6), -220], [X(34), -210]], { b: 4, farbe: F.hautL, stufe: 8 });
  }
  // Brauen: kräftig, eine hochgezogen („das glaub ich dir nicht“)
  const br = [-1, 1].map(q => { const g = gruppe(k, q * 74, -254); linie(frei(g, E), q < 0 ? [[-44, 4], [-6, -20], [36, -6]] : [[-36, 14], [8, 0], [46, 10]], { b: 14, spitz: .7, farbe: '#4A1C10', stufe: 8 }); return g; });
  // Münder
  const m = {}, neu = n => (m[n] = gruppe(k)), M = E + 2;
  { const g = neu('laecheln'); linie(frei(g, M), [[-34, -52], [-6, -42], [26, -48], [50, -66]], { b: 8, stufe: 8 }); linie(frei(g, M), [[46, -76], [56, -66], [54, -54]], { b: 5, stufe: 8 }); linie(frei(g, M), [[-8, -27], [8, -25], [20, -29]], { b: 4, farbe: F.hautL, stufe: 8 }); linie(frei(g, M), [[70, -78], [76, -64], [70, -52]], { b: 4.5, farbe: F.hautL, stufe: 8 }); }
  { const g = neu('zu'); linie(frei(g, M), [[-28, -50], [0, -47], [30, -51]], { b: 8, stufe: 8 }); }
  { const g = neu('grinsen'), T = teil(g, [[-46, -68, 1], [0, -60], [50, -72, 1], [36, -38], [4, -24], [-28, -34]], { farbe: '#6A2024', ebene: M, kontur: 8, flecken: [{ p: [[-56, -80, 1], [56, -84, 1], [46, -56], [0, -45], [-42, -54]], farbe: '#FCFAF4' }, { p: oval(4, -26, 20, 9), farbe: '#D0635C' }] }); linie(T, [[1, -62], [1, -46]], { b: 2.6, farbe: '#8d9096' }); linie(frei(g, M), [[66, -82], [72, -68], [66, -56]], { b: 4.5, farbe: F.hautL, stufe: 8 }); }
  { const g = neu('offen'); teil(g, [[-28, -64], [0, -68], [28, -64], [24, -36], [0, -24], [-22, -36]], { farbe: '#5E1A1E', ebene: M, kontur: 8, flecken: [{ p: [[-40, -80, 1], [40, -80, 1], [30, -56], [-30, -56]], farbe: '#FCFAF4' }, { p: oval(2, -28, 16, 9), farbe: '#D0635C' }] }); }
  { const g = neu('schrei'); teil(g, [[-40, -74, 1], [0, -82], [40, -74, 1], [44, -36], [0, -12], [-42, -36]], { farbe: '#4B1216', ebene: M, kontur: 8, flecken: [{ p: [[-50, -94, 1], [50, -94, 1], [40, -66], [-40, -66]], farbe: '#FCFAF4' }, { p: oval(2, -22, 26, 14), farbe: '#D0635C' }] }); }
  // Haare vorn: Seitenscheitel, zwei weiche Schwünge, hinter die Ohren gestrichen
  const hv = gruppe(k);
  const H = teil(hv, [[-146, -78, 1], [-162, -140], [-170, -196], [-192, -250], [-206, -326], [-190, -410], [-134, -480], [-66, -508], [-34, -496, 1], [30, -520], [122, -492], [188, -412], [207, -326], [194, -250], [172, -196], [164, -140], [150, -78, 1], [146, -170], [134, -240], [92, -300], [24, -338], [-46, -362, 1], [-84, -326], [-124, -272], [-144, -200]], {
    farbe: F.haar, ebene: E + 6, kontur: w, schraffur: [30, 18], schraffAbstand: 13, schraffBreite: 4, schraffWinkel: -.5, flecken: [{ p: [[96, -300], [150, -420], [230, -430, 1], [230, -80, 1], [140, -80, 1], [146, -220]], farbe: F.haarS, alpha: .8 }, { p: [[-60, -380], [30, -362], [110, -322], [150, -260], [160, -200, 1], [100, -260, 1], [-20, -310, 1]], farbe: F.haarS, alpha: .6 }] });
  for (const p of [[[-46, -364], [-46, -430], [-34, -500]], [[-54, -360], [-90, -424], [-96, -500]], [[-62, -352], [-130, -396], [-164, -452]], [[-74, -338], [-146, -340], [-204, -350]], [[-92, -316], [-150, -290], [-196, -270]], [[-114, -286], [-152, -240], [-168, -180]], [[-134, -240], [-154, -180], [-152, -110]],
    [[-36, -360], [4, -430], [26, -516]], [[-10, -350], [66, -408], [100, -500]], [[22, -338], [112, -384], [164, -450]], [[54, -322], [140, -340], [204, -362]], [[84, -304], [152, -292], [200, -282]], [[110, -274], [156, -240], [176, -190]], [[136, -230], [156, -170], [156, -110]]]) linie(H, p, { b: 5, farbe: '#4A1C10' });
  // feine lose Härchen über der Kontur
  for (const p of [[[-66, -504], [-84, -524], [-108, -526]], [[40, -514], [66, -540], [100, -536]], [[180, -420], [206, -424], [222, -408]], [[-190, -252], [-208, -234], [-206, -212]]]) linie(frei(hv, E + 5), p, { b: 4.6, farbe: F.haarS, spitz: 1 });
  linie(H, [[-170, -288], [-140, -316], [-100, -350]], { b: 12, farbe: F.haarL, spitz: .6, stufe: 7 }); linie(H, [[-10, -372], [44, -352], [84, -330]], { b: 9, farbe: F.haarL, spitz: .6, stufe: 7 }); linie(H, [[-130, -484], [-100, -494]], { b: 10, farbe: F.haarL, spitz: .5, stufe: 7 }); linie(H, [[-22, -522], [-4, -512]], { b: 9, farbe: F.haarL, spitz: .5, stufe: 7 });
  const los = [ // lose Strähnen
    [[-44, -366], [[-4, 0, 1], [26, 24], [62, 60], [78, 112, 1], [44, 78], [8, 40]]],
    [[-50, -362], [[4, 0, 1], [-18, 14], [-42, 36], [-58, 60, 1], [-28, 52], [-2, 28]]],
    [[-150, -110], [[-6, 0, 1], [8, 2, 1], [2, 40], [-16, 74, 1], [-12, 36]]]].map(([o, p], i) => { const g = gruppe(hv, ...o), T = teil(g, p, { farbe: F.haar, ebene: E + (i < 2 ? 8 : 5), kontur: i < 2 ? 8 : w, schatten: [6, 5], schattenFarbe: F.haarS }); if (i < 2) linie(T, [p[0], p[1], p[2]].map(([a, b]) => [a * .9, b * .9]), { b: 3.6, farbe: '#4A1C10' }); return g; });
  // Schutzbrille im Haar
  const S = teil(hv, [[-194, -352, 1], [-120, -424], [0, -452], [120, -424], [194, -352, 1], [196, -318, 1], [120, -388], [0, -416], [-120, -388], [-196, -318, 1]], { farbe: '#5B3520', ebene: E + 10, kontur: 9, schatten: [4, 10] }); linie(S, [[-186, -346], [-116, -414], [0, -441], [116, -414], [186, -346]], { b: 3, farbe: '#D29A63', spitz: 0 });
  for (const q of [-1, 1]) {
    teil(hv, oval(q * 60, -428, 52, 46, q * .2), { fertig: true, farbe: F.messing, ebene: E + 12, kontur: 10, schatten: [9, 8], schattenFarbe: F.messingS });
    const T = teil(hv, oval(q * 60, -428, 36, 31, q * .2), { fertig: true, farbe: '#2F6E73', ebene: E + 14, kontur: 6, schatten: [7, 7], schattenFarbe: '#1B474C' }); linie(T, [[q * 60 - 22, -426], [q * 60 - 4, -450]], { b: 9, farbe: '#BFE6E2', spitz: .3 }); linie(T, [[q * 60 - 10, -414], [q * 60 + 14, -446]], { b: 4.5, farbe: '#BFE6E2', spitz: .3 });
    for (const a of [.9, 2.3, 3.9, 5.4]) teil(hv, oval(q * 60 + Math.cos(a) * 44, -428 + Math.sin(a) * 38.5, 3.6, 3.6, 0, 12), { fertig: true, farbe: '#6B4511', ebene: E + 14, kontur: 0 });
  }
  teil(hv, [[-12, -438, 1], [12, -438, 1], [12, -418, 1], [-12, -418, 1]], { farbe: F.messing, ebene: E + 13, kontur: 7, schatten: [3, 6], schattenFarbe: F.messingS });
  const f = { k, hv, hh, br, iris, los };
  f.lider = v => { zust.offen.visible = v < .35; zust.halb.visible = v >= .35 && v < .75; zust.zu.visible = v >= .75; };
  f.mund = n => { for (const x in m) m[x].visible = x === n; };
  f.blick = (x, y) => iris.forEach(g => g.position.set(x, y, 0));
  f.lider(0); f.mund('laecheln'); f.blick(7, 0); return f;
}
