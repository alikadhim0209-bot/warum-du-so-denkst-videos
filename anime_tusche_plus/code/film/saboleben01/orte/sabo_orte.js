// sabo_orte.js – neue Orte für „Sabos Leben der Reihe nach“ (27.12.2026). opt.teil:
//   'zimmer'  Sabos Zimmer im Adelshaus: hohes Fenster, Himmelbett, Goldrahmen, Kronleuchter, Kamin, Teppich. zeit: 'tag' | 'nacht' (rotes Glühen hinter der Mauer)
//   'tor'     das geschlossene Stadttor zum Müllberg bei Nacht, Feuerschein dahinter, Funken, Rauch. zeit 'tag': friedlich
//   'lager'   Lager der Revolutionsarmee auf der weißen Insel: Zelte, Feuer, Fahnen, Felsen, Leute. zeit: 'tag' | 'nacht'
//   'zelt'    Kommandozelt innen: Kartentisch, Laterne, Kisten, Fahne, Feldbett (bett: true → Decke auf Ebene 72 vor der Figur), Licht durch den Eingang
// boden = 400. Anker stehen unten in fertig(). Alles frei gezeichnet, keine Logos.
import { Ort, himmel, wolkenZug, voegel, berge, huegel, rauch, stein, kiste, fass, fahne, sterne, maennchen, staub, treiben, schattenEllipse, dunkler, heller, mische, zufall, R, klemme } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export function baue(b, opt = {}) { return ({ zimmer, tor, lager, zelt }[opt.teil] ?? zimmer)(b, opt); }

/** Flammen als züngelnde Formen: liste [x, y, breite, hoehe]; echte Bewegung über Skalierung und Neigung je Zunge */
function flammen(ort, ebene, liste, par = 1) {
  const s = ort.schicht(ebene, par), z = [];
  liste.forEach(([x, y, w, h], i) => { for (const [f, k, e] of [[0xd8401a, 1, 0], [0xff8a24, 0.7, 1], [0xffd65a, 0.4, 2]]) { const m = s.maler({ kontur: e ? 0 : 3 }); { const a = w * k * 0.5, q = h * k; m.teil([[-a * 0.9, 0], [-a * 1.15, q * 0.2], [-a * 0.95, q * 0.4], [-a * 1.12, q * 0.64], [-a * 0.62, q * 0.46], [-a * 0.5, q * 0.7], [-a * 0.1, q * 1.02], [-a * 0.02, q * 0.66], [a * 0.3, q * 0.52], [a * 0.72, q * 0.82], [a * 0.74, q * 0.5], [a * 1.12, q * 0.28], [a * 0.9, 0]], f, { glatt: 2, schraffur: false }); }; m.mesh.position.set(x, y, 0); z.push({ o: m.mesh, i, k }); } });
  ort.jeBild((t) => { for (const q of z) { const p = t * (5 + (q.i % 3)) + q.i * 1.7; q.o.scale.set(1 + 0.08 * Math.sin(p * 1.3), 1 + 0.2 * Math.sin(p) + 0.08 * Math.sin(p * 2.7), 1); q.o.rotation.z = 0.09 * Math.sin(p * 0.8 + q.k * 3); } });
}
/** Funken steigen */
function funken(ort, ebene, n, [x0, y0, x1, y1], farbe = 0xffb040) {
  const s = ort.schicht(ebene, 1.05), rz = zufall(77), L = Array.from({ length: n }, () => { const m = s.maler({ kontur: 0 }); m.flach(ellipse(0, 0, 5, 7, 0, 8), farbe); return { o: m.mesh, u: rz(), v: rz(), g: 0.5 + rz(), ph: rz() * 6.28 }; });
  ort.jeBild((t) => { for (const q of L) { const v = (q.v + t * 0.09 * q.g) % 1; q.o.position.set(x0 + (x1 - x0) * q.u + 60 * Math.sin(t * 0.9 + q.ph) * v, y0 + (y1 - y0) * v, 0); q.o.scale.setScalar(q.g * (1 - v) * 1.3 + 0.1); } });
}
const wiegeTuch = (oben, hoehe, amp, tempo = 1.1) => (x, y) => { const k = (oben - y) / hoehe; return k > 0 ? [amp * k, 0, x * 0.012 + y * 0.004, tempo] : null; };

function zimmer(b, opt) {
  const nacht = opt.zeit === 'nacht', ort = new Ort(b, { breite: 2600, hoehe: 2500, boden: 400 }), X0 = ort.x0 - 100, X1 = ort.x1 + 100;
  const wand = nacht ? 0x4a4468 : 0x9fb4c8, holz = nacht ? 0x5a3a34 : 0x9a6440, gold = nacht ? 0xb08a3a : 0xe0b84a, stoff = nacht ? 0x6a2440 : 0xb03a4e;
  // Blick aus dem Fenster: Oberstadt, Mauer, dahinter der Müllberg (nachts brennt er)
  const sF = ort.schicht(8, 0.7), mF = sF.maler({ kontur: 3 });
  himmel(mF, 40, 1060, 700, 1900, nacht ? [0xc8482a, 0x8a2f4a, 0x3a2458, 0x1c1838] : [0xf4ecd0, 0xc4e2ee, 0x8cc4e6, 0x6aaedc]);
  if (nacht) sterne(mF, 60, 1500, 1040, 1880, 26, {});
  berge(mF, 20, 1080, 900, 260, nacht ? 0x3a2440 : 0xa9b0a0, { n: 7, seed: 4 });
  for (let i = 0; i < 9; i++) { const x = 60 + i * 118, h = 120 + (i * 53) % 90; mF.rechteck(x, 760, 104, h, nacht ? 0x2e2444 : 0xf2e4cc, {}); mF.teil([[x - 10, 760 + h], [x + 52, 820 + h], [x + 114, 760 + h]], nacht ? 0x3c2038 : 0xc86a50, {}); mF.rechteck(x + 36, 790, 28, 44, nacht ? 0xffc860 : 0x5a86a8, { kontur: 2 }); }
  mF.rechteck(20, 1000, 1060, 70, nacht ? 0x2a2038 : 0xb8b0a4, {}); for (let i = 0; i < 18; i++) mF.rechteck(30 + i * 60, 1070, 34, 26, nacht ? 0x2a2038 : 0xb8b0a4, { kontur: 2.5 });
  if (nacht && !opt.ruhig) { flammen(ort, 9, Array.from({ length: 8 }, (_, i) => [120 + i * 120, 1078, 120, 210 + (i * 67) % 120]), 0.7); rauch(ort, ort.schicht(9, 0.7), 420, 1260, { farbe: 0x3a2a3a, weich: true, groesse: 2.6, hoehe: 420 }); } else if (!nacht) { wolkenZug(ort, ort.schicht(8, 0.6), [{ x: 200, y: 1500, b: 260, h: 80, v: 14, seed: 3 }, { x: 760, y: 1660, b: 320, h: 100, v: 10, seed: 8 }]); voegel(ort, ort.schicht(8, 0.7), { n: 4, y0: 1300, y1: 1600, groesse: 26 }); }
  // Wand mit Fensterloch
  const s = ort.schicht(12, 1), m = s.maler({ kontur: 4 });
  const W = [[X0, 400], [190, 400], [190, 1560], [260, 1720], [540, 1800], [820, 1720], [890, 1560], [890, 700], [190, 700], [190, 400], [X1, 400], [X1, ort.y1 + 100], [X0, ort.y1 + 100]]; m.flach(W, wand);
  for (let x = X0; x < X1; x += 130) if (x < 130 || x > 930) { m.flach(R(x, 640, x + 62, ort.y1 + 100), heller(wand, 0.09)); for (let y = 760; y < ort.y1; y += 210) { m.flach(ellipse(x + 31, y, 15, 24, 0, 12), mische(wand, gold, 0.35)); m.flach(ellipse(x + 31, y + 26, 8, 12, 0, 8), mische(wand, gold, 0.35)); } }
  m.rechteck(X0, 400, X1 - X0, 226, holz, { kontur: 0 }); m.rechteck(X0, 616, X1 - X0, 26, gold, { schatten: 5 }); m.rechteck(X0, 400, X1 - X0, 30, dunkler(holz, 0.3), {});
  for (let x = X0; x < X1; x += 210) m.rechteck(x + 22, 452, 166, 136, heller(holz, 0.12), { schatten: 6, kontur: 3.5 });
  const rand = [[176, 690], [176, 1566], [252, 1732], [540, 1816], [828, 1732], [904, 1566], [904, 690]]; m.linie(rand, 38, 0x181018, { }); m.linie(rand, 28, gold); m.linie([[176, 692], [904, 692]], 40, 0x181018); m.linie([[180, 694], [900, 694]], 30, heller(gold, 0.2));
  for (const x of [540]) { m.linie([[x, 700], [x, 1800]], 20, 0x181018); m.linie([[x, 700], [x, 1800]], 13, 0xf4ecdc); } for (const y of [1000, 1300, 1560]) { m.linie([[192, y], [888, y]], 16, 0x181018); m.linie([[192, y], [888, y]], 9, 0xf4ecdc); }
  // Bilder in Goldrahmen, Kamin rechts, Regal links
  for (const [x, y, w, h, f] of [[-560, 1240, 260, 340, 0x6a4a5a], [-190, 1420, 200, 240, 0x4a6a7a], [1180, 1420, 240, 300, 0x5a5a3a]]) { m.rechteck(x - 22, y - 22, w + 44, h + 44, gold, { schatten: 10 }); m.rechteck(x, y, w, h, nacht ? dunkler(f, 0.3) : f, {}); m.teil([[x + w * 0.2, y], [x + w * 0.28, y + h * 0.4], [x + w * 0.72, y + h * 0.4], [x + w * 0.8, y]], 0x2a2440, { glatt: 1 }); m.kreis(x + w / 2, y + h * 0.58, w * 0.16, 0xe8c4a0, { ry: h * 0.16 }); }
  m.rechteck(1120, 400, 420, 480, 0xe8e0d4, { schatten: 14 }); m.rechteck(1090, 870, 480, 44, 0xf6f0e6, { schatten: 6 }); m.rechteck(1200, 400, 260, 330, 0x1c1418, {}); for (const [x, h] of [[1150, 90], [1500, 120]]) { m.rechteck(x, 914, 34, h, gold, {}); m.kreis(x + 17, 914 + h, 24, 0xfff0c8, { ry: 30 }); }
  m.rechteck(1220, 402, 220, 36, 0x4a2c1c, {}); flammen(ort, 13, [[1280, 430, 90, 170], [1340, 430, 110, 230], [1396, 430, 80, 150]]);
  const reg = [-760, 400]; m.rechteck(reg[0], reg[1], 330, 780, dunkler(holz, 0.15), { schatten: 12 }); { const rz = zufall(5); for (let r = 0; r < 4; r++) { m.rechteck(reg[0] + 20, reg[1] + 40 + r * 180, 290, 150, 0x2a1c18, {}); let x = reg[0] + 26; while (x < reg[0] + 290) { const w = 18 + rz() * 20, h = 90 + rz() * 50; m.rechteck(x, reg[1] + 42 + r * 180, w, h, [0x8a3040, 0x2f5a7a, 0x4a7a4a, 0xc89a3a, 0x6a4a80][Math.floor(rz() * 5)], { kontur: 2.5 }); x += w + 2; } } }
  // Boden: Parkett und Teppich
  const mb = ort.schicht(14, 1).maler({ kontur: 3 }); mb.flach(R(X0, ort.y0 - 100, X1, 402), dunkler(holz, 0.05));
  for (let i = 0; i < 7; i++) { const y = 392 - i * i * 9 - i * 22; mb.linie([[X0, y], [X1, y]], 3, dunkler(holz, 0.4)); } for (let i = -16; i <= 16; i++) mb.linie([[540 + i * 120, 400], [540 + i * 230, ort.y0 - 100]], 2.5, dunkler(holz, 0.35));
  mb.teil(ellipse(540, 250, 720, 130, 0, 44), stoff, { kontur: 4.5 }); mb.teil(ellipse(540, 250, 640, 108, 0, 44), heller(stoff, 0.16), { kontur: 3 }); mb.linie([...ellipse(540, 250, 560, 90, 0, 44), [1100, 250]], 6, gold);
  if (!nacht) { const ml = ort.schicht(15, 1).maler({ kontur: 0 }); ml.flach([[210, 700], [530, 700], [260, 170], [-200, 170]], 0xfff6d8, { alpha: 0.16 }); ml.flach([[550, 700], [870, 700], [700, 170], [320, 170]], 0xfff6d8, { alpha: 0.16 }); }
  // Vorhänge, Kronleuchter
  const mv = ort.schicht(16, 1).maler({ kontur: 4 }); mv.wiege(wiegeTuch(1840, 1300, nacht ? 14 : 24)); m.rechteck(60, 1840, 960, 26, gold, {});
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 540 + sx * (330 + i * 52), p = []; for (let k = 0; k <= 10; k++) p.push([x - 30, 1850 - k * 122]); for (let k = 10; k >= 0; k--) p.push([x + 30, 1850 - k * 122]); mv.teil(p, i % 2 ? stoff : heller(stoff, 0.1), {}); }
  const kn = ort.schicht(17, 1).knoten(), mk = ort._schichten[ort._schichten.length - 1].maler({ kontur: 3.5, eltern: kn }); kn.position.set(540, 2460, 0); mk.linie([[0, 0], [0, -330]], 8, 0x181018); mk.teil([[-210, -360], [0, -330], [210, -360], [150, -410], [-150, -410]], gold, { glatt: 1 }); for (const x of [-190, -95, 0, 95, 190]) { mk.rechteck(x - 9, -350, 18, 50, 0xfff6e0, {}); mk.kreis(x, -284, 12, 0xffd25a, { ry: 20 }); mk.kreis(x, -424, 10, 0xcfe8f4, { ry: 16 }); }
  ort.jeBild((t) => { kn.rotation.z = 0.02 * Math.sin(t * 0.9); });
  return ort.fertig({ mitte: [540, 400], links: [220, 400], rechts: [860, 400], fenster: [540, 1100] }, {});
}

function tor(b, opt) {
  const nacht = opt.zeit !== 'tag', ort = new Ort(b, { breite: 2800, hoehe: 2700, boden: 400 }), X0 = ort.x0 - 100, X1 = ort.x1 + 100;
  const mh = ort.schicht(6, 0.2).maler({ kontur: 0 }); himmel(mh, X0 - 600, X1 + 600, 600, ort.y1 + 300, nacht ? [0xe8662a, 0xb03a2c, 0x5a2444, 0x241a3c] : [0xf4ead0, 0xc4e2ee, 0x8cc4e6, 0x6aaedc]);
  if (nacht) { sterne(mh, X0, 2100, X1, ort.y1 + 100, 40, {}); flammen(ort, 9, Array.from({ length: 16 }, (_, i) => [-820 + i * 180, 1290, 210, 330 + (i * 97) % 260]), 0.85); const sr = ort.schicht(8, 0.8); for (const x of [-400, 140, 700, 1300]) rauch(ort, sr, x, 1500, { farbe: 0x2e2230, n: 7, weich: true, groesse: 5, hoehe: 900, drift: 200 }); } else { wolkenZug(ort, ort.schicht(8, 0.4), [{ x: 0, y: 1800, b: 420, h: 120, v: 12, seed: 2 }]); }
  const st = nacht ? 0x6e5460 : 0xb9ad9c, m = ort.schicht(12, 1).maler({ kontur: 4.5 });
  m.rechteck(X0, 400, X1 - X0, 960, st, { schatten: 10 });
  const rz = zufall(11); for (let r = 0; r < 12; r++) for (let x = X0 + (r % 2) * 70; x < X1; x += 140) { const f = mische(st, rz() > 0.5 ? 0xffffff : 0x1c1830, 0.05 + rz() * 0.1); if (rz() > 0.35) m.flach(R(x + 5, 405 + r * 79, x + 134, 478 + r * 79), f); } for (let r = 1; r < 12; r++) m.linie([[X0, 401 + r * 79], [X1, 401 + r * 79]], 2.6, dunkler(st, 0.45));
  for (let x = X0; x < X1; x += 170) m.rechteck(x, 1350, 104, 92, st, { schatten: 8 }); if (nacht) m.linie([[X0, 1356], [X1, 1356]], 9, 0xff9a4a);
  // Torbogen, geschlossene Flügel mit Eisen
  for (const sx of [-1, 1]) { const x = 540 + sx * 420; m.rechteck(x - 90, 400, 180, 1130, dunkler(st, 0.08), { schatten: 12 }); m.rechteck(x - 112, 1500, 224, 70, st, { schatten: 6 }); m.teil([[x - 118, 1570], [x, 1760], [x + 118, 1570]], nacht ? 0x4a2434 : 0xb85a48, { schatten: 12 }); m.rechteck(x - 26, 1120, 52, 110, nacht ? 0xffb848 : 0x2a2630, {}); m.kreis(x, 1230, 26, nacht ? 0xffb848 : 0x2a2630, { ry: 26 }); }
  m.teil([[180, 400], [180, 1130], [280, 1290], [540, 1360], [800, 1290], [900, 1130], [900, 400]], dunkler(st, 0.35), { schatten: 0 });
  const h = nacht ? 0x5a3626 : 0x8a5a38; for (const sx of [-1, 1]) { const f = (u, v) => [540 + sx * u, v]; m.teil([f(4, 402), f(330, 402), f(330, 1110), f(240, 1238), f(4, 1300)], h, { schatten: 8 }); for (let i = 1; i < 6; i++) m.linie([f(i * 56, 404), f(i * 56, 1284 - i * i * 6)], 3, dunkler(h, 0.4)); for (const y of [520, 800, 1070]) { m.teil([f(6, y), f(322, y), f(322, y + 44), f(6, y + 44)], 0x3a3a44, {}); for (let i = 0; i < 5; i++) m.kreis(...f(40 + i * 62, y + 22), 9, 0x8a8c98, { kontur: 2.5 }); } m.kreis(...f(48, 730), 34, 0x3a3a44, {}); m.kreis(...f(48, 730), 20, h, {}); }
  m.rechteck(236, 636, 608, 56, dunkler(h, 0.12), { schatten: 8 });                                                   // Riegelbalken
  if (nacht) { const g = ort.schicht(13, 1).maler({ kontur: 0 }); g.wiege((x, y) => [3, 3, y * 0.02, 3]); g.linie([[540, 410], [540, 1290]], 9, 0xffb040); g.flach([[190, 402], [890, 402], [980, 340], [100, 340]], 0xff8a30, { alpha: 0.6 }); }
  const mb = ort.schicht(14, 1).maler({ kontur: 3 }), bo = nacht ? 0x4a3a48 : 0xc2b49c; mb.flach(R(X0, ort.y0 - 100, X1, 402), bo); const r2 = zufall(21); for (let i = 0; i < 90; i++) { const v = r2(), y = 385 - v * v * 560, w = 60 + v * 90; mb.teil(ellipse(X0 + r2() * (X1 - X0), y, w, 14 + v * 20, 0, 10), mische(bo, r2() > 0.5 ? 0xffffff : 0x1c1830, 0.1), { kontur: 2.4, schraffur: false }); }
  for (const [x, w] of [[-260, 120], [1330, 140]]) { kiste(mb, x, 400, w, w, {}); fass(mb, x + 150, 396, 100, 140, {}); }
  if (nacht) funken(ort, 78, 34, [-300, 500, 1400, 1900]);
  staub(ort, ort.schicht(17, 1), { n: 7, y: 380, streu: 60, farbe: nacht ? 0x7a5a60 : 0xe0d4bc, v: 60 });
  return ort.fertig({ mitte: [540, 400], links: [200, 400], rechts: [900, 400], tor: [540, 800] }, {});
}

function zeltHaus(m, x, y, w, h, f) { m.teil([[x - w / 2, y], [x - w * 0.42, y + h * 0.5], [x, y + h], [x + w * 0.42, y + h * 0.5], [x + w / 2, y]], f, { schatten: 14 }); m.teil([[x - w * 0.12, y], [x, y + h * 0.62], [x + w * 0.12, y]], 0x241e24, {}); m.linien([[[x, y + h], [x - w * 0.24, y]], [[x, y + h], [x + w * 0.24, y]]], 3, dunkler(f, 0.35)); m.linie([[x, y + h], [x, y + h + 40]], 7, 0x4a3426); for (const s of [-1, 1]) m.linie([[x + s * w * 0.42, y + h * 0.5], [x + s * w * 0.66, y]], 3, 0x3a2a20); }
function lager(b, opt) {
  const nacht = opt.zeit === 'nacht', ort = new Ort(b, { breite: 3200, hoehe: 2500, boden: 400 }), X0 = ort.x0 - 100, X1 = ort.x1 + 100;
  const mh = ort.schicht(6, 0.15).maler({ kontur: 0 }); himmel(mh, X0 - 600, X1 + 600, 500, ort.y1 + 200, nacht ? [0x5a4a7a, 0x3a3468, 0x242250, 0x16163a] : [0xf6ecd4, 0xcfe6ee, 0x94c8e6, 0x6cb0dc]); if (nacht) sterne(mh, X0, 1300, X1, ort.y1, 70, {});
  wolkenZug(ort, ort.schicht(7, 0.25), [{ x: 100, y: 1600, b: 460, h: 120, v: 16, seed: 2 }, { x: 900, y: 1840, b: 380, h: 110, v: 12, seed: 5 }], nacht ? { farbe: 0x4a4a78, schattenFarbe: 0x34345e } : {});
  const weiss = nacht ? 0x8a88a8 : 0xf0ece2; berge(ort.schicht(9, 0.4).maler({ kontur: 3.5 }), X0 - 300, X1 + 300, 640, 900, mische(weiss, 0x9ab0c8, 0.3), { n: 9, seed: 6, tief: 400 });
  const m = ort.schicht(12, 0.7).maler({ kontur: 4 });                                                    // Felsburg der Rebellen
  m.teil([[260, 560], [300, 980], [400, 1010], [420, 1240], [500, 1260], [520, 1480], [600, 1500], [640, 1250], [730, 1230], [760, 1000], [860, 970], [900, 560]], mische(weiss, 0xb8b0a8, 0.3), { schatten: 26 }); for (const [x, y] of [[440, 1100], [560, 1340], [560, 1100], [690, 1090], [360, 820], [500, 840], [640, 830], [780, 820]]) { m.rechteck(x - 15, y, 30, 56, nacht ? 0xffc860 : 0x4a5a70, {}); m.kreis(x, y + 56, 15, nacht ? 0xffc860 : 0x4a5a70, {}); }
  { const rz = zufall(14); for (let i = 0; i < 46; i++) { const x = 330 + rz() * 480, y = 590 + rz() * 360; m.linie([[x, y], [x + 30 + rz() * 24, y]], 3, dunkler(weiss, 0.3)); } for (let i = 0; i < 16; i++) { const x = 440 + rz() * 230, y = 1040 + rz() * 190; m.linie([[x, y], [x + 34, y]], 3, dunkler(weiss, 0.3)); } m.teil([[530, 560], [530, 700], [580, 750], [630, 700], [630, 560]], 0x4a3426, {}); for (const [x, y, h] of [[566, 1480, 310], [-300, 880, 310], [1340, 820, 350]]) m.linie([[x, y], [x, y + h]], 11, 0x3a2a20); }
  const sf = ort.schicht(13, 0.7); fahne(sf.maler({ kontur: 3 }), 566, 1780, 190, 120, 0x9a2c30, {}); fahne(sf.maler({ kontur: 3 }), -300, 1180, 160, 100, 0x2f6a44, {}); fahne(sf.maler({ kontur: 3 }), 1340, 1160, 160, 100, 0x2f6a44, {});
  const mz = ort.schicht(16, 0.88).maler({ kontur: 4.5 }), zf = nacht ? 0x4a6058 : 0x8ea882; huegel(mz, (x) => 500 + 24 * Math.sin(x * 0.006), X0, X1, 300, weiss, { kontur: 4 });
  for (const [x, w, h] of [[-520, 420, 380], [-80, 340, 300], [1080, 380, 340], [1540, 440, 400]]) zeltHaus(mz, x, 500, w, h, zf);
  const sL = ort.schicht(18, 0.92); for (const [x, tun, f, w] of [[-260, 'gehen', 0x4a6a8a, 160], [130, 'stehen', 0x8a5a3a, 0], [900, 'gehen', 0x6a4a6a, 200], [1300, 'ueben', 0x3a6a4a, 0]]) maennchen(ort, sL, x, 470, 210, { hemd: f, hose: 0x3a3440, haar: 0x2a2024, tun, weg: w, phase: x * 0.01 });
  const mb = ort.schicht(20, 1).maler({ kontur: 3 }); huegel(mb, (x) => 404 + 5 * Math.sin(x * 0.01), X0, X1, ort.y0 - 200, dunkler(weiss, 0.05), { kontur: 4 }); const rz = zufall(9); for (let i = 0; i < 60; i++) { const y = 370 - rz() * 500; mb.linie([[X0 + rz() * (X1 - X0), y]].flatMap(([x]) => [[x, y], [x + 60 + rz() * 80, y + 3]]), 3, dunkler(weiss, 0.25)); }
  for (const [x, w, h] of [[-420, 220, 170], [1420, 260, 200], [40, 90, 56]]) stein(mb, x, 372, w, h, dunkler(weiss, 0.12), {}); kiste(mb, 1090, 392, 130, 120, {}); kiste(mb, 1210, 384, 110, 100, {}); fass(mb, -160, 392, 100, 140, {});
  { const mf = ort.schicht(22, 1).maler({ kontur: 3.5 }); for (const s of [-1, 1]) mf.teil([[-20 + s * 90, 392], [-20 - s * 60, 430], [-20 - s * 56, 450], [-20 + s * 96, 412]], 0x5a3a24, {}); } flammen(ort, 23, [[-50, 430, 90, 170], [0, 430, 100, 210]]);
  if (nacht) funken(ort, 24, 14, [-120, 480, 120, 1200]); staub(ort, ort.schicht(25, 1), { n: 8, y: 380, streu: 70, farbe: nacht ? 0x9a98b8 : 0xffffff, v: 70 }); if (!nacht) voegel(ort, ort.schicht(10, 0.5), { n: 5, y0: 1500, y1: 1900, groesse: 32 });
  return ort.fertig({ mitte: [540, 400], links: [200, 400], rechts: [900, 400], feuer: [-20, 430] }, {});
}

function zelt(b, opt) {
  const nacht = opt.zeit === 'nacht', ort = new Ort(b, { breite: 2400, hoehe: 2400, boden: 400 }), X0 = ort.x0 - 100, X1 = ort.x1 + 100, tuch = nacht ? 0x7a6a58 : 0xc9b78e, licht = nacht ? 0x2a2a52 : 0xfff2cc;
  const mf = ort.schicht(8, 0.75).maler({ kontur: 3 }); himmel(mf, 500, 1200, 380, 1500, nacht ? [0x4a4478, 0x2a2a5a, 0x1c1c42] : [0xfaf0d8, 0xd8eaf0, 0xa8d2ea]); berge(mf, 460, 1240, 460, 380, nacht ? 0x5a5880 : 0xece6da, { n: 4, seed: 3 }); if (nacht) sterne(mf, 560, 900, 1140, 1440, 14, {});
  const m = ort.schicht(12, 1).maler({ kontur: 4 });
  m.flach([[X0, 400], [690, 400], [840, 1330], [1010, 400], [X1, 400], [X1, ort.y1 + 100], [X0, ort.y1 + 100]], tuch); m.linie([[690, 400], [840, 1330], [1010, 400]], 12, dunkler(tuch, 0.4));
  for (let i = -7; i <= 7; i++) { const x = 540 + i * 190; if (x > 660 && x < 1040) continue; m.linie([[540 + i * 60, ort.y1], [x, 404]], 3.4, dunkler(tuch, 0.28)); m.flach([[540 + i * 60, ort.y1], [540 + i * 60 + 22, ort.y1], [x + 60, 404], [x, 404]], dunkler(tuch, 0.08)); }
  const mv = ort.schicht(13, 1).maler({ kontur: 4 }); mv.wiege(wiegeTuch(1340, 900, 20, 1.4)); mv.teil([[838, 1336], [1016, 404], [1120, 404], [1090, 700], [960, 1040]], heller(tuch, 0.12), { schatten: 10 }); mv.teil([[842, 1336], [684, 404], [600, 404], [640, 760], [740, 1080]], heller(tuch, 0.05), { schatten: 10 });
  for (const x of [80, 1290]) { m.linie([[x, 400], [x + (540 - x) * 0.25, ort.y1]], 34, 0x1a1210); m.linie([[x, 400], [x + (540 - x) * 0.25, ort.y1]], 24, 0x7a5436); }
  // Karte und Fahne an der Wand, Waffenständer, Regal
  m.rechteck(-330, 1000, 330, 250, 0xe8d8ac, { schatten: 8 }); { const q = zufall(8); for (let i = 0; i < 7; i++) m.teil(ellipse(-300 + q() * 270, 1040 + q() * 170, 24 + q() * 30, 14 + q() * 20, q(), 9), [0x9ab07a, 0xc8a464, 0x8aa8b0][i % 3], { kontur: 2.4, glatt: 1 }); m.linien([[[-290, 1060], [-200, 1130], [-90, 1100], [-40, 1190]]], 4, 0xb03030); m.kreis(-40, 1190, 10, 0xc02828, { kontur: 2.5 }); }
  const mw = ort.schicht(13, 1).maler({ kontur: 4 }); mw.wiege(wiegeTuch(1500, 420, 10)); mw.teil([[180, 1480], [410, 1480], [410, 1140], [295, 1080], [180, 1140]], 0x2f6a44, { schatten: 10 }); mw.linie([[200, 1460], [390, 1460], [390, 1152], [295, 1104], [200, 1152], [200, 1460]], 7, 0xd8b050); mw.linien([[[240, 1220], [270, 1330], [262, 1410]], [[290, 1210], [318, 1330], [308, 1420]], [[340, 1220], [364, 1330], [352, 1400]]], [16, 3], 0xf0e6d0);
  for (let i = 0; i < 4; i++) { const x = -470 + i * 42; m.linie([[x, 404], [x + 26, 900 + i * 24]], 15, 0x1a1210); m.linie([[x, 404], [x + 26, 900 + i * 24]], 8, i % 2 ? 0x8a8e9a : 0x7a5436); }
  const mb = ort.schicht(14, 1).maler({ kontur: 3 }), bo = nacht ? 0x5a4a40 : 0xa08a66; mb.flach(R(X0, ort.y0 - 100, X1, 402), bo); for (let i = 0; i < 7; i++) { const y = 390 - i * i * 9 - i * 22; mb.linie([[X0, y], [X1, y]], 3, dunkler(bo, 0.3)); } mb.teil([[60, 372], [900, 372], [1040, 190], [-80, 190]], nacht ? 0x5a2c34 : 0x9a4a44, { kontur: 4 }); mb.linie([[84, 350], [880, 350], [996, 212], [-36, 212], [84, 350]], 6, 0xd8b050);
  kiste(mb, -300, 398, 170, 160, {}); kiste(mb, -290, 556, 130, 110, {}); fass(mb, 1200, 396, 120, 170, {}); kiste(mb, 1360, 398, 160, 150, {});
  if (!nacht) { const ml = ort.schicht(15, 1).maler({ kontur: 0 }); ml.flach([[840, 1330], [1010, 400], [820, 150], [240, 150], [690, 400]], 0xfff4d0, { alpha: 0.17 }); }
  // Laterne pendelt
  const kn = ort.schicht(17, 1).knoten(), mk = ort._schichten[ort._schichten.length - 1].maler({ kontur: 3.5, eltern: kn }); kn.position.set(560, 2300, 0); mk.linie([[0, 0], [0, -380]], 5, 0x181018); const gl = ort._schichten[ort._schichten.length - 1].maler({ kontur: 0, eltern: kn }); gl.flach(ellipse(0, -450, 190, 190, 0, 30), 0xffdc78, { alpha: 0.14 }); mk.rechteck(-44, -400, 88, 20, 0x3a3038, {}); mk.rechteck(-36, -500, 72, 100, 0xffe08a, {}); mk.linien([[[-12, -400], [-12, -500]], [[12, -400], [12, -500]]], 4, 0x3a3038); mk.rechteck(-46, -518, 92, 20, 0x3a3038, {});
  ort.jeBild((t) => { kn.rotation.z = 0.05 * Math.sin(t * 1.3); });
  { const s = ort.schicht(76, 1), rz = zufall(31), L = Array.from({ length: 16 }, () => { const q = s.maler({ kontur: 0 }); q.flach(ellipse(0, 0, 4, 4, 0, 7), 0xfff6d8); return { o: q.mesh, u: rz(), v: rz(), p: rz() * 6.28 }; }); ort.jeBild((t) => { for (const q of L) { q.o.position.set(120 + q.u * 860 + 40 * Math.sin(t * 0.5 + q.p), 500 + ((q.v + t * 0.018) % 1) * 1000, 0); q.o.scale.setScalar(0.6 + 0.4 * Math.sin(t * 1.4 + q.p)); } }); }
  if (opt.tisch) {                                                                                       // Kartentisch vor den Figuren (Ebene 74)
    const mt = ort.schicht(74, 1).maler({ kontur: 5 }), hz = nacht ? 0x6a452c : 0x9a6a40; mt.rechteck(60, 200, 60, 380, dunkler(hz, 0.15), { schatten: 8 }); mt.rechteck(960, 200, 60, 380, dunkler(hz, 0.15), { schatten: 8 }); mt.teil([[10, 560], [1070, 560], [1020, 640], [60, 640]], hz, {}); mt.rechteck(6, 520, 1068, 44, dunkler(hz, 0.1), { schatten: 8 });
    mt.teil([[230, 574], [600, 574], [580, 628], [260, 628]], 0xe8d8ac, { kontur: 3 }); mt.linie([[290, 590], [380, 612], [500, 596]], 4, 0xb03030); mt.rechteck(830, 596, 58, 66, 0xf0ece4, { kontur: 4 }); mt.linie([[888, 646], [910, 640], [908, 614], [888, 610]], 7, TINTE_); const d = ort.schicht(75, 1), dm = [0, 1, 2].map(() => { const q = d.maler({ kontur: 0 }); q.flach(ellipse(0, 0, 13, 9, 0, 12), 0xffffff, { alpha: 0.4 }); return q.mesh; }); ort.jeBild((t) => dm.forEach((o, i) => { const v = (t * 0.35 + i / 3) % 1; o.position.set(858 + 12 * Math.sin(v * 7 + i), 680 + v * 170, 0); o.scale.setScalar(0.5 + v * (1 - v) * 5); }));
  }
  if (opt.bett) {                                                                                        // Feldbett von der Seite: Gestell hinten (44), Decke vorn (72)
    const mg = ort.schicht(44, 1).maler({ kontur: 5 }); mg.rechteck(110, 400, 40, 420, 0x6a452c, { schatten: 6 }); mg.rechteck(930, 400, 40, 300, 0x6a452c, { schatten: 6 }); mg.rechteck(120, 540, 840, 90, 0xe4dcc8, { schatten: 10 }); mg.teil([[150, 630], [160, 720], [240, 748], [380, 730], [400, 640]], 0xfaf6ec, { glatt: 1, schatten: 10 });
    const md = ort.schicht(72, 1).maler({ kontur: 5 }); md.wiege((x, y) => (y > 640 && x < 640 ? [0, 5, 0, 1.6] : null)); md.teil([[400, 480], [390, 690], [470, 744], [640, 730], [800, 716], [930, 690], [960, 480]], nacht ? 0x3f6a5a : 0x6a9a80, { glatt: 1, schatten: 18 }); md.linien([[[470, 730], [520, 640], [500, 520]], [[640, 722], [690, 620], [670, 510]], [[820, 706], [850, 620], [840, 510]]], 5, 0x2a4a3e); md.rechteck(110, 460, 860, 50, 0x7a5436, { schatten: 8 }); for (const x of [130, 920]) md.rechteck(x, 380, 34, 90, 0x7a5436, {});
  }
  return ort.fertig({ mitte: [540, 400], links: [220, 400], rechts: [860, 400], kissen: [270, 720], bett: [540, 640], tisch: [540, 600], eingang: [850, 400] }, {});
}
const TINTE_ = 0x181018; void treiben; void schattenEllipse; void heller; void klemme;
