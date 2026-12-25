// weg_gerade.js – schnurgerader Feldweg bis zum Horizont (Fluchtpunkt), Wegweiser mit Pfeil, Zäune, Felder.
// Anker: weg_start, weg_mitte, weg_ende (Fluchtpunkt), wegweiser, links, rechts
// Bewegung: Wolken ziehen, Vögel fliegen, Windmühle dreht, Getreide und Gras wiegen, Staub weht über den Weg,
// Bauer geht fern am Feldrand, Vogel wippt auf dem Wegweiser, Blütenblätter treiben, Fähnchen am Wegweiser flattert.
import { Ort, himmel, wolkenZug, voegel, huegel, grasKante, bueschel, baum, staub, treiben, figurGeht, blume, stein, fahne, hausJP, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 400 });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, HY = 1050, FP = [540, HY], YB = -420, rz = zufall(23), DU = 0xd6e6ee;
  const s0 = ort.schicht(0, 0.08), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, 800, 2600, [0xe6f2f2, 0xcce8f2, 0xb2dcf0, 0x9acdea, 0x84bee4]);
  m0.flach(ellipse(860, 1780, 150, 150, 0, 40), 0xffffff, { alpha: 0.2 }); m0.flach(ellipse(860, 1780, 110, 110, 0, 40), 0xffffff, { alpha: 0.25 }); m0.flach(ellipse(860, 1780, 78, 78, 0, 40), 0xfffbe6);
  wolkenZug(ort, ort.schicht(3, 0.14), [{ x: -250, y: 1900, b: 460, h: 120, v: 15, seed: 2 }, { x: 420, y: 1560, b: 560, h: 140, v: 19, seed: 5 }, { x: 1180, y: 1990, b: 400, h: 100, v: 12, seed: 7 }, { x: 60, y: 1330, b: 320, h: 74, v: 23, seed: 9 }, { x: 1000, y: 1280, b: 280, h: 62, v: 17, seed: 11 }, { x: 1500, y: 1600, b: 420, h: 100, v: 21, seed: 4 }], { kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.22), { n: 5, y0: 1250, y1: 1750, groesse: 15, v: 62, kontur: 1.8, seed: 8 });
  // Ferne: Hügel, Baumreihe, Windmühle, Hof
  const s2 = ort.schicht(10, 0.3), m2 = s2.maler({ kontur: 2.5, dunst: [DU, 0.4] });
  huegel(m2, (x) => 1110 + 60 * Math.sin(x * 0.003 + 1) + 30 * Math.sin(x * 0.009), X0, X1, 900, 0x8fbc8a);
  const m2b = s2.maler({ kontur: 2.5, dunst: [DU, 0.25] });
  huegel(m2b, (x) => 1062 + 22 * Math.sin(x * 0.005 + 2), X0, X1, 900, 0x9ac884);
  for (let i = 0; i < 18; i++) { const x = X0 + 60 + i * 130 + rz() * 50; if (Math.abs(x - 540) < 130) continue; baum(m2b, x, 1058 + 22 * Math.sin(x * 0.005 + 2), 80 + rz() * 60, i % 2 ? 0x6fae6a : 0x7ab870, { kontur: 2, seed: i, blaetter: false, amp: 3 }); }
  hausJP(m2b, 250, 1062, 120, 62, { kontur: 2, tuer: 0.3, fenster: [-0.5] });
  const MX = 860, MY = 1070;                                                                          // Windmühle
  m2b.teil([[MX - 30, MY], [MX + 30, MY], [MX + 18, MY + 130], [MX - 18, MY + 130]], 0xe9dfc8, { kontur: 2.2, schatten: 4 });
  m2b.teil([[MX - 24, MY + 130], [MX + 24, MY + 130], [MX, MY + 164]], 0x9a5a48, { kontur: 2.2 });
  m2b.rechteck(MX - 8, MY, 16, 30, 0x6a4a34, { kontur: 1.6 });
  const fl = s2.maler({ kontur: 2, dunst: [DU, 0.25] });
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a), P = (u, v) => [u * c - v * s, u * s + v * c]; fl.linie([P(0, 0), P(92, 0)], 4, 0x4a3a30); fl.teil([P(22, 3), P(90, 3), P(90, 24), P(22, 20)], 0xf6efdc, {}); for (const u of [40, 58, 76]) fl.linie([P(u, 3), P(u, 22)], 1.5, 0x8a7a6a); }
  fl.kreis(0, 0, 6, 0x4a3a30, { n: 10 }); fl.mesh.position.set(MX, MY + 124, 0);
  ort.jeBild((t) => { fl.mesh.rotation.z = -t * 0.9; });
  // Boden: Felder als Fächer vom Fluchtpunkt
  const s3 = ort.schicht(30, 1); let m = s3.maler({ kontur: 3.5 });
  m.flach(R(X0 - 400, YB, X1 + 400, HY), 0xa6d486);
  const FELD = [0xa6d486, 0xdcd286, 0x98cc7c, 0xc8de90, 0xb4d67a, 0xe4d892], kanten = [-3600, -2500, -1700, -1100, -620, -260];
  const xs = [...kanten, ...kanten.map((v) => 1080 - v).reverse()];
  for (let i = 0; i < xs.length - 1; i++) {
    if (i === kanten.length - 1) continue;
    const f = FELD[i % FELD.length], xa = xs[i], xb = xs[i + 1];
    m.flach([[FP[0], HY], [xb, YB], [xa, YB]], f);
    const n = 5; for (let k = 1; k < n; k++) { const x = xa + ((xb - xa) * k) / n; m.linie([[FP[0], HY], [x, YB]], [0.6, 5], dunkler(f, 0.2)); }
    m.linie([[FP[0], HY], [xa, YB]], [1, 7], 0x5a8a4a);
  }
  // Querbänder (Feldgrenzen) – werden zum Horizont dichter
  for (let k = 1; k < 7; k++) { const y = HY - 1470 / (1 + k * 0.9); m.linie([[X0 - 400, y], [X1 + 400, y]], 1 + 6 / (1 + k), 0x6a9a56, { alpha: 0.6 }); }
  // Getreide-/Grasreihen wiegen (vorn groß, hinten klein)
  for (let k = 0; k < 9; k++) {
    const sc = 1 / (1 + k * 0.42), y = HY - 1100 * sc, hh = 70 * sc + 6;
    for (const [xa, xb, f, sd] of [[X0 - 200, 540 - 430 * sc - 40 * sc, k % 2 ? 0xd8cc7a : 0x8cc470, k], [540 + 430 * sc + 40 * sc, X1 + 200, k % 2 ? 0x8cc470 : 0xd8cc7a, k + 20]])
      grasKante(m, () => y, xa, xb, f, { h: hh, schritt: 22 * sc + 5, tief: hh * 0.5, kontur: 2.6 * sc + 0.6, amp: hh * 0.3, seed: sd, phase: k });
  }
  // Weg
  const WB = 420, wl = [[FP[0] - 4, HY], [FP[0] + 4, HY], [540 + WB + 60, YB], [540 - WB - 60, YB]];
  m.teil(wl, 0xe2d0a8, { kontur: 3.5 });
  m.flach([[FP[0] + 1, HY], [FP[0] + 4, HY], [540 + WB + 60, YB], [540 + WB * 0.45, YB]], 0xcbb88e, { art: 2 });
  for (const sx of [-0.42, 0.42]) m.linie([[FP[0], HY], [540 + sx * (WB + 60), YB]], [0.6, 16], 0xcdb98e);
  m.flach([[FP[0] - 0.4, HY], [FP[0] + 0.4, HY], [540 + 44, YB], [540 - 44, YB]], 0xa6cc80);
  for (let i = 0; i < 40; i++) { const sc = 0.12 + rz() * 0.88, y = HY - 1300 * sc, x = 540 + (rz() - 0.5) * 2 * WB * sc * 0.95; if (rz() > 0.6) stein(m, x, y, 30 * sc, 14 * sc, 0xbab4a6, { kontur: 3 * sc }); else m.linie([[x, y], [x + 40 * sc, y + 2 * sc]], 4 * sc, 0xc4b088); }
  // Zäune links und rechts (Pfosten werden zum Horizont kleiner)
  const zs = []; for (let j = 0; j < 16; j++) zs.push(0.78 / (1 + j * 0.42));
  for (const sx of [-1, 1]) {
    const P = (sc, h) => [540 + sx * (WB + 110) * sc, HY - 1300 * sc + h * sc];
    for (const h of [250, 450]) { const pl = zs.map((sc) => P(sc, h)); pl.push([FP[0], HY]); m.linie(pl, [30, 0.5], 0x15121a); m.linie(pl, [19, 0.2], 0xb8946a); }
    zs.forEach((sc) => { const [x, y] = P(sc, 0), w = 30 * sc; m.teil([[x - w, y], [x + w, y], [x + w, y + 540 * sc], [x, y + 580 * sc], [x - w, y + 540 * sc]], 0xa8845a, { kontur: 3.5 * sc + 0.4, schatten: 4 * sc, schraffur: false }); });
  }
  // Gras und Blumen am Wegrand
  for (let i = 0; i < 30; i++) { const sc = 0.2 + rz() * 0.75, sx = rz() > 0.5 ? 1 : -1, x = 540 + sx * (WB + 20 + rz() * 80) * sc, y = HY - 1300 * sc; bueschel(m, x, y, 70 * sc, 0x78b866, { kontur: 3 * sc + 0.5 }); if (i % 3 === 0) blume(m, x + sx * 60 * sc, y - 10 * sc, 60 * sc, [0xf2a0b0, 0xfff2f0, 0xf6d860][i % 3 === 0 ? (i / 3) % 3 | 0 : 0], { kontur: 2.4 * sc + 0.4 }); }
  // Wegweiser
  const WX = 880, WY = 420, HOLZ = 0xa8845a, WM = 1.35;
  const kW = s3.knoten(); kW.scale.set(WM, WM, 1); kW.position.set(WX * (1 - WM), WY * (1 - WM), 0);   // Wegweiser in echter Größe (gut 2 m neben einer Figur mit Maßstab 0,6)
  const mAlt = m; m = s3.maler({ kontur: 2.8, eltern: kW });
  m.flach(ellipse(WX + 16, WY, 70, 12, 0, 20), 0x7aa862);
  m.teil([[WX - 15, WY], [WX + 15, WY], [WX + 12, WY + 560], [WX - 12, WY + 560]], HOLZ, { kontur: 4, schatten: 5, gleich: true });
  m.linien([[[WX - 4, WY + 40], [WX - 3, WY + 200]], [[WX + 4, WY + 260], [WX + 3, WY + 420]]], 2, dunkler(HOLZ, 0.4));
  const brett = R(WX - 150, WY + 428, WX + 150, WY + 560);
  m.teil(brett, 0xc8a070, { kontur: 4, schatten: 5 });
  m.linien([[[WX - 140, WY + 470], [WX + 140, WY + 472]], [[WX - 140, WY + 516], [WX + 140, WY + 514]]], 1.6, 0xa8845a);
  m.teil([[WX - 62, WY + 440], [WX - 62 + 22, WY + 440], [WX - 62 + 22, WY + 500], [WX - 62 + 52, WY + 500], [WX - 62 + 11, WY + 550], [WX - 62 - 30, WY + 500], [WX - 62, WY + 500]].map(([x, y]) => [x - 11 + 62, y]), 0x7a3a34, { kontur: 2.5 });   // Pfeil geradeaus
  for (const [x, y] of [[WX - 132, WY + 546], [WX + 132, WY + 546], [WX - 132, WY + 442], [WX + 132, WY + 442]]) m.kreis(x, y, 5, 0x3a3432, { kontur: 0, n: 8 });
  m.teil([[WX - 70, WY + 330], [WX + 150, WY + 322], [WX + 190, WY + 366], [WX + 150, WY + 410], [WX - 70, WY + 402]], 0xb8946a, { kontur: 4, schatten: 4 });
  m.linien([[[WX - 30, WY + 352], [WX + 110, WY + 348]], [[WX - 30, WY + 380], [WX + 80, WY + 377]]], 6, 0x6a4a34);
  // Fähnchen oben und Vogel
  m = mAlt;
  const mf = s3.maler({ kontur: 2.4, eltern: kW });
  mf.linie([[WX, WY + 560], [WX, WY + 640]], 5, 0x4a3a30);
  fahne(mf, WX + 2, WY + 640, 92, 50, 0xd86a5a, { kontur: 3, amp: 9, freq: 4 });
  const kv = s3.knoten(kW); kv.position.set(WX - 104, WY + 562, 0);
  const mv = s3.maler({ kontur: 2.6, eltern: kv });
  mv.linien([[[-6, 0], [-6, 12]], [[6, 0], [6, 12]]], 2.5, 0x3a2e28);
  mv.teil(ellipse(0, 28, 26, 19, 0.15, 18), 0x8a6a56, { schatten: 3, schraffur: false }); mv.teil([[22, 30], [50, 22], [24, 20]], 0x6a4e40, {});
  mv.kreis(-20, 44, 13, 0x8a6a56, { n: 14 }); mv.teil([[-31, 46], [-44, 42], [-31, 39]], 0xf0b84a, { kontur: 2 }); mv.flach(ellipse(-24, 47, 2.6, 2.6, 0, 8), 0x15121a);
  ort.jeBild((t) => { const h = Math.max(0, Math.sin(t * 2.4)) ** 6; kv.position.y = WY + 562 + h * 14; kv.rotation.z = Math.sin(t * 1.3) * 0.12 - h * 0.2; });
  figurGeht(ort, ort.figur('dorf_a', 31, 1, { x: 150, y: HY - 1300 * 0.2, massstab: 0.05, aendern: { hut: { art: 'strohhut', farbe: 0xe6cf88, band: 0x8a6a3a } } }), { x0: 150, x1: 440, y: HY - 1300 * 0.2, dauer: 10, pause: 2.5, seed: 6, schatten: s3 });
  staub(ort, s3, { n: 5, y: 330, streu: 420, v: 70, farbe: 0xeadcbc });
  // ganz vorn
  const s5 = ort.schicht(84, 1.12), m5 = s5.maler({ kontur: 4.5 });
  grasKante(m5, (x) => 20 + 30 * Math.sin(x * 0.008) + (Math.abs(x - 540) < 360 ? -140 : 40), X0 - 200, X1 + 200, 0x68a454, { h: 140, schritt: 34, tief: 600, amp: 30, kontur: 4 });
  treiben(ort, s5, { n: 8, bereich: [ort.x0, 250, ort.x1, 1500], farben: [0xf6c0cc, 0xfbe0e4, 0xa9c86a], groesse: 20, v: 120, fall: 30, seed: 9 });
  return ort.fertig({ weg_start: [540, 400], weg_mitte: [540, 760], weg_ende: FP, wegweiser: [WX, WY], links: [250, 400], rechts: [760, 400] });
}
