// schiff_deck.js – Deck der Going Merry von der Seite: Reling, Mast mit Segel (Totenkopf mit Strohhut, frei nachgebaut),
// Bug mit Schafskopf, Kajüte mit Tür und Mandarinenbäumen auf dem Dach, Fässer, Kiste (Markenzeichen), Meer und Himmel.
// Anker: mitte, kiste (+ kisteGroesse), mast, tuer, bug, reling, faesser
// Bewegung: Das Schiff schaukelt – Meer, Horizont und Himmel heben, senken und neigen sich hinter der Reling; Wellen wogen,
// Wolken ziehen, Möwen fliegen, Segel bläht sich, Flagge flattert, Mandarinenbäume wiegen, Laterne pendelt, Taue schwingen, Gischt spritzt am Bug.
import { Ort, himmel, wolkenZug, voegel, wellen, baum, fass, kiste, fahne, wind, berge, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 400 });
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, DY = 470, HY = 900, rz = zufall(43);
  const HOLZ = 0xd8b684, HD = 0xa87a4c, WEISS = 0xf2e8d0;
  // ---- Himmel und Meer (schaukeln als Ganzes) ----
  const sh = ort.schicht(0, 0.1), kh = sh.knoten(); sh.haengeAn(kh);
  const m0 = sh.maler({ kontur: 0 });
  himmel(m0, X0 - 300, X1 + 300, HY - 300, 2900, [0xe4f2f4, 0xc8e6f2, 0xaedaf0, 0x96caea, 0x80bae2]);
  m0.flach(ellipse(880, 1820, 140, 140, 0, 40), 0xffffff, { alpha: 0.2 }); m0.flach(ellipse(880, 1820, 78, 78, 0, 40), 0xfffbe6);
  wolkenZug(ort, sh, [{ x: -250, y: 1780, b: 480, h: 125, v: 17, seed: 2 }, { x: 520, y: 1380, b: 520, h: 130, v: 22, seed: 5 }, { x: 1180, y: 1900, b: 420, h: 105, v: 14, seed: 7 }, { x: 60, y: 1180, b: 340, h: 78, v: 26, seed: 9 }, { x: 1000, y: 1120, b: 300, h: 66, v: 19, seed: 11 }, { x: 1500, y: 1500, b: 440, h: 105, v: 24, seed: 4 }], { kontur: 2.5 });
  voegel(ort, sh, { n: 5, y0: 1100, y1: 1700, groesse: 26, v: 75, kontur: 2, seed: 9 });
  const ss = ort.schicht(8, 0.25), ks = ss.knoten(); ss.haengeAn(ks);
  const m1 = ss.maler({ kontur: 2.5 });
  m1.rechteck(X0 - 300, 100, X1 - X0 + 600, HY - 100, 0x6fb8de, { kontur: 2.5 });
  berge(m1, 1000, 1500, HY, 90, 0x86b0a8, { seed: 5, n: 2, tief: 2, kontur: 2 });
  m1.wiege((x) => [16, 0, x * 0.03, 1.8]);
  for (let i = 0; i < 50; i++) { const y = HY - 14 - rz() * rz() * 200, x = X0 + rz() * (X1 - X0), w = 18 + rz() * 70; m1.linie([[x, y], [x + w, y]], 2.5, i % 3 ? 0xffffff : 0x5aa0cc); }
  m1.wiege(null);
  wellen(ss.maler({ kontur: 3 }), X0 - 300, X1 + 300, 780, 0x5aa6d4, { amp: 16, len: 200, yU: 100, freq: 1.4, seed: 2 });
  wellen(ss.maler({ kontur: 3.5 }), X0 - 300, X1 + 300, 640, 0x4a94c8, { amp: 24, len: 300, yU: 0, versatz: 120, freq: 1.15, phase: 2, seed: 3 });
  ort.jeBild((t) => {
    const a = Math.sin(t * 0.9) * 0.014, y = Math.sin(t * 0.9 + 1.2) * 16;
    for (const k of [kh, ks]) { k.rotation.z = a; k.position.set(540 - (540 * Math.cos(a) - 900 * Math.sin(a)), 900 - (540 * Math.sin(a) + 900 * Math.cos(a)) + y, 0); }
  });

  // ---- Schiff ----
  const s = ort.schicht(30, 1), m = s.maler({ kontur: 4 });
  // Reling (hinter dem Deck): Baluster, Handlauf; zum Bug steigt sie an
  const ry = (x) => (x > 820 ? ((x - 820) / 260) ** 2 * 190 : 0);
  const BX = 965, BY = 1010;
  m.teil([[840, DY - 30], [1090, DY - 30], [1075, DY + 200], [1050, BY - 150], [1030, BY - 50], [900, BY - 60], [880, BY - 240], [850, DY + 200]], WEISS, { kontur: 4, glatt: 2, schatten: 8 });   // Bugsteven/Hals hinter der Reling
  for (let x = 250; x <= 1080; x += 74) {
    const y = DY + ry(x) * 0.55;
    m.teil([[x - 9, y], [x + 9, y], [x + 7, y + 40], [x + 13, y + 80], [x + 7, y + 120], [x + 9, y + 150 + ry(x) * 0.45], [x - 9, y + 150 + ry(x) * 0.45], [x - 7, y + 120], [x - 13, y + 80], [x - 7, y + 40]], 0xc49a62, { kontur: 3.5, glatt: 1, schatten: 3, schraffur: false });
  }
  const hl = [], ul = []; for (let x = 236; x <= 1100; x += 36) { hl.push([x, DY + 164 + ry(x)]); ul.push([x, DY + 14 + ry(x) * 0.55]); }
  m.linie(hl, 36, 0x15121a); m.linie(hl, 27, HD); m.linie(hl.map(([x, y]) => [x, y + 7]), 5, heller(HD, 0.3));
  m.linie(ul, 26, 0x15121a); m.linie(ul, 17, HD);
  // Bug mit Schafskopf (Hals, Wolle, Hörner)
  for (const [dx, dy, r] of [[-66, 96, 44], [-18, 122, 46], [34, 112, 42], [-92, 40, 38], [-98, -20, 34], [70, 78, 34]]) m.kreis(BX + dx, BY + dy, r, 0xfdfaf2, { kontur: 4, n: 22 });
  for (const [dx, dy, r] of [[-66, 96, 44], [-18, 122, 46], [34, 112, 42], [-92, 40, 38], [-98, -20, 34], [70, 78, 34]]) m.flach(ellipse(BX + dx, BY + dy, r, r, 0, 22), 0xfdfaf2);
  m.teil(ellipse(BX + 10, BY, 108, 92, -0.12, 36), 0xfbf3e2, { kontur: 4, schatten: 9 });
  m.teil(ellipse(BX + 78, BY - 26, 44, 36, -0.2, 24), 0xf6e2cc, { kontur: 3.5 });                       // Schnauze
  m.linie([[BX + 60, BY - 44], [BX + 84, BY - 52], [BX + 106, BY - 40]], 3.5, 0x2a2420); m.flach(ellipse(BX + 96, BY - 18, 6, 4, 0, 8), 0x2a2420);
  for (const dx of [-8, 44]) { m.kreis(BX + dx, BY + 20, 17, 0xffffff, { kontur: 3, n: 16 }); m.flach(ellipse(BX + dx + 4, BY + 18, 8, 8, 0, 10), 0x15121a); m.flach(ellipse(BX + dx + 7, BY + 22, 3, 3, 0, 6), 0xffffff); }
  for (const sx of [-1, 1]) {                                                                           // Hörner (Spirale)
    const pl = []; for (let i = 0; i <= 22; i++) { const a = 0.6 + i * 0.33, r = 50 - i * 1.9; pl.push([BX + sx * 62 - 20 + (sx < 0 ? -1 : 1) * Math.cos(a) * r * (sx < 0 ? 1 : 0.7), BY + 78 + Math.sin(a) * r]); }
    m.linie(pl, [30, 12], 0x15121a); m.linie(pl, [21, 5], 0xe8c878);
  }
  // Deck (Planken längs)
  m.rechteck(X0, ort.y0 - 100, X1 - X0, DY - ort.y0 + 100, HOLZ, { kontur: 0 });
  m.linie([[X0, DY], [X1, DY]], 5, 0x15121a);
  for (let i = 1; i < 14; i++) { const y = DY - i * i * 3.2 - i * 26; m.linie([[X0, y], [X1, y]], 2 + i * 0.3, HD); for (let k = 0; k < 6; k++) { const x = X0 + ((k * 397 + i * 211) % (X1 - X0)); m.linie([[x, y], [x, y + (i * 2 + 1) * 3.2 + 26]], 2 + i * 0.2, HD); } }
  m.flach(R(X0, DY - 40, X1, DY - 3), 0xb89462, { art: 2 }); m.flach(R(X0, DY - 16, X1, DY - 3), 0xb89462);
  // Kajüte links mit Tür, Bullauge, Dachreling
  const KR = 250, KH = 1020;
  m.rechteck(X0, DY, KR - X0, KH - DY, WEISS, { kontur: 4, schatten: 10, gleich: true, schraffur: 50 });
  for (let x = X0 + 60; x < KR; x += 60) m.linie([[x, DY], [x, KH]], 2, 0xcbbd9c);
  m.flach(R(X0, KH - 60, KR, KH), 0xcbbd9c); m.flach(R(X0, KH - 120, KR, KH - 60), 0xb8aa88, { art: 2 });
  const TX = 110;
  m.rechteck(TX - 112, DY, 224, 516, HD, { kontur: 4 }); m.rechteck(TX - 94, DY + 8, 188, 492, 0xb8875a, { kontur: 3, schatten: 6, gleich: true });
  for (const x of [-47, 0, 47]) m.linie([[TX + x, DY + 12], [TX + x, DY + 496]], 2, 0x8a6240);
  for (const y of [70, 430]) { m.rechteck(TX - 94, DY + y, 60, 16, 0x4a4e58, { kontur: 2.5 }); m.kreis(TX - 80, DY + y + 8, 4, 0x15121a, { kontur: 0, n: 8 }); }   // Türbänder
  m.kreis(TX, DY + 370, 48, 0x5a5e68, { kontur: 3.5, n: 24 }); m.kreis(TX, DY + 370, 35, 0xaedaf0, { kontur: 3, n: 20 }); m.linie([[TX - 18, DY + 382], [TX + 8, DY + 394]], 4, 0xffffff);
  m.rechteck(TX + 50, DY + 216, 26, 60, 0x8a6a3a, { kontur: 2.5 }); m.kreis(TX + 63, DY + 246, 14, 0xe8c45a, { kontur: 3, n: 12 });                                         // Türknauf
  m.kreis(-250, DY + 330, 56, 0x5a5e68, { kontur: 4, n: 28 }); m.kreis(-250, DY + 330, 42, 0xaedaf0, { kontur: 3, n: 24 }); m.linie([[-272, DY + 344], [-244, DY + 360]], 5, 0xffffff);
  m.rechteck(X0, KH, KR - X0 + 26, 34, HD, { kontur: 4, schatten: 4, gleich: true });
  for (let x = X0 + 30; x <= KR; x += 62) m.rechteck(x - 6, KH + 34, 12, 70, 0xc49a62, { kontur: 3 });
  m.rechteck(X0, KH + 100, KR - X0 + 16, 18, HD, { kontur: 3.5 });
  // Mandarinenbäume in Kübeln auf dem Dach
  for (const [x, h, sd] of [[-330, 330, 3], [-90, 370, 5], [140, 320, 7]]) { m.teil([[x - 50, KH + 34], [x + 50, KH + 34], [x + 60, KH + 100], [x - 60, KH + 100]], 0xb4553f, { kontur: 3.5, schatten: 5 }); baum(m, x, KH + 96, h, 0x5fa85a, { seed: sd, kontur: 3.5, frucht: 0xf5a03a, kroneB: 0.36, amp: 9, dick: 0.05 }); }
  // Mast, Rah, Krähennest
  const MX = 480, RY = 1960;
  m.teil([[MX - 30, DY - 30], [MX + 30, DY - 30], [MX + 20, 2330], [MX - 20, 2330]], 0xb8875a, { kontur: 4.5, schatten: 8, gleich: true });
  for (const y of [DY + 40, 900, 1300, RY - 40]) m.rechteck(MX - 34, y, 68, 22, 0x5a5e68, { kontur: 3 });
  m.rechteck(MX - 56, DY - 44, 112, 34, HD, { kontur: 4 });
  // Wanten (Taue zur Reling), schwingen leicht
  const mt = s.maler({ kontur: 0 });
  mt.wiege((x, y) => { const k = Math.sin(Math.PI * klemmeY(y)); return [5 * k, 0, y * 0.004, 1.4]; });
  function klemmeY(y) { return Math.max(0, Math.min(1, (y - DY - 164) / (RY - 60 - DY - 164))); }
  for (const xe of [290, 350, 610, 670]) { const pl = []; for (let i = 0; i <= 10; i++) pl.push([xe + (MX - xe) * (i / 10), DY + 164 + (RY - 60 - DY - 164) * (i / 10)]); mt.linie(pl, 5, 0x3a2e28); }
  for (let k = 1; k < 9; k++) { const u = k / 10; mt.linie([[290 + (MX - 290) * u, DY + 164 + (RY - 224 - DY) * u], [670 + (MX - 670) * u, DY + 164 + (RY - 224 - DY) * u]], 3, 0x4a3a30); }
  // Segel (bläht sich) mit Totenkopf und Strohhut
  const msg = s.maler({ kontur: 4 }), SB = 430, SU = 1330;
  const sw = (x, y) => { const v = Math.max(0, (RY - y) / (RY - SU)), u = (x - MX) / SB; return [22 * v * (1 - u * u * 0.5), 12 * v * v, u * 1.2, 1.3]; };
  msg.wiege(sw);
  const sp = []; for (let i = 0; i <= 12; i++) sp.push([MX - SB + (2 * SB * i) / 12, RY]);
  for (let i = 0; i <= 6; i++) sp.push([MX + SB + 20 * Math.sin((Math.PI * i) / 6), RY - ((RY - SU) * i) / 6]);
  for (let i = 12; i >= 0; i--) sp.push([MX - SB + (2 * SB * i) / 12, SU - 50 * Math.sin((Math.PI * i) / 12)]);
  for (let i = 6; i >= 0; i--) sp.push([MX - SB - 20 * Math.sin((Math.PI * i) / 6), RY - ((RY - SU) * i) / 6]);
  msg.teil(sp, 0xf8f1de, { schatten: 12, schraffur: 44, schattenFarbe: 0xcfc4a4 });
  for (const u of [-0.62, -0.2, 0.24, 0.66]) { const pl = []; for (let i = 0; i <= 8; i++) pl.push([MX + u * SB + 10 * Math.sin(i * 0.8), RY - 10 - ((RY - SU - 60) * i) / 8]); msg.linie(pl, 3, 0xd8ceb0); }
  const EX = MX, EY = 1650;
  for (const sgn of [-1, 1]) { const a = [EX - 150, EY - 30 + sgn * 100], c = [EX + 150, EY - 30 - sgn * 100]; msg.linie([a, c], 36, 0x15121a); msg.linie([a, c], 26, 0xfdfaf2); for (const p of [a, c]) for (const d of [-14, 14]) { msg.kreis(p[0] + (p === a ? -8 : 8), p[1] + d, 17, 0xfdfaf2, { kontur: 4.5, n: 14 }); } msg.linie([a, c], 24, 0xfdfaf2); }
  msg.teil(ellipse(EX, EY, 104, 96, 0, 36), 0xfdfaf2, { kontur: 5 });
  msg.teil([[EX - 58, EY - 70], [EX + 58, EY - 70], [EX + 48, EY - 136], [EX - 48, EY - 136]], 0xfdfaf2, { kontur: 5, glatt: 1 });
  msg.flach(R(EX - 54, EY - 84, EX + 54, EY - 60), 0xfdfaf2);
  for (const dx of [-42, 42]) msg.flach(ellipse(EX + dx, EY - 6, 27, 31, 0, 20), 0x15121a);
  msg.flach([[EX, EY - 34], [EX - 11, EY - 56], [EX + 11, EY - 56]], 0x15121a);
  msg.linie([[EX - 44, EY - 98], [EX + 44, EY - 98]], 5, 0x15121a); for (const dx of [-22, 0, 22]) msg.linie([[EX + dx, EY - 80], [EX + dx, EY - 118]], 4.5, 0x15121a);
  msg.teil(ellipse(EX, EY + 62, 164, 30, 0, 36), 0xf2cf62, { kontur: 5 });                                // Strohhut
  msg.teil(ellipse(EX, EY + 74, 98, 62, 0, 30).filter(([, y]) => y >= EY + 66), 0xf2cf62, { kontur: 5 });
  msg.flach(R(EX - 96, EY + 62, EX + 96, EY + 76), 0xf2cf62); msg.rechteck(EX - 95, EY + 66, 190, 24, 0xc8453c, { kontur: 3.5 });
  msg.wiege(null);
  m.rechteck(MX - SB - 40, RY - 10, 2 * SB + 80, 30, 0x9a6f48, { kontur: 4 });
  // Rah liegt vor dem Segelkopf, Krähennest darüber
  const mk = s.maler({ kontur: 4 });
  mk.rechteck(MX - SB - 40, RY - 10, 2 * SB + 80, 30, 0x9a6f48, { schatten: 4, gleich: true });
  for (const u of [-0.8, -0.4, 0, 0.4, 0.8]) mk.rechteck(MX + u * SB - 7, RY - 24, 14, 50, 0x3a2e28, { kontur: 2.5 });
  mk.teil([[MX - 86, 2110], [MX + 86, 2110], [MX + 70, 2030], [MX - 70, 2030]], 0xc49a62, { schatten: 6 });
  for (const x of [-44, 0, 44]) mk.linie([[MX + x, 2034], [MX + x * 1.2, 2108]], 2.5, 0x8a6240); mk.rechteck(MX - 92, 2104, 184, 18, HD, {});
  mk.linie([[MX, 2330], [MX, 2430]], 7, 0x3a2e28);
  const wf = fahne(mk, MX + 4, 2430, 130, 76, 0x2a2a32, { kontur: 3.5, amp: 12, freq: 3.4 });
  mk.wiege(wf); mk.flach(ellipse(MX + 62, 2396, 15, 14, 0, 12), 0xfdfaf2); mk.linien([[[MX + 40, 2378], [MX + 84, 2414]], [[MX + 84, 2378], [MX + 40, 2414]]], 5, 0xfdfaf2); mk.wiege(null);
  // Fässer, Kiste, Tau-Rolle
  fass(mk, 318, 440, 160, 230, {}); fass(mk, 452, 428, 150, 212, { holz: 0x8a6444 });
  const KX = 800, KY = 432, KG = [150, 150];
  kiste(mk, KX, KY, KG[0], KG[1], {});
  for (let i = 0; i < 4; i++) mk.teil(ellipse(650, 410 + i * 9, 54 - i * 3, 15, 0, 20), i % 2 ? 0xd8c090 : 0xc8ae7a, { kontur: 3 });
  // Laterne an der Kajüte pendelt
  const kl = s.knoten(); kl.position.set(232, DY + 470, 0);
  mk.linie([[196, DY + 470], [238, DY + 470]], 6, 0x3a2e28);
  const ml = s.maler({ kontur: 3, eltern: kl });
  ml.linie([[0, 0], [0, -30]], 3, 0x3a2e28); ml.rechteck(-18, -42, 36, 12, 0x3a3432, {}); ml.teil([[-15, -42], [15, -42], [19, -92], [-19, -92]], 0xffe9a6, {}); ml.rechteck(-20, -102, 40, 10, 0x3a3432, {}); ml.linie([[0, -44], [0, -92]], 2, 0x8a6a3a);
  // Gischt am Bug
  const gi = [];
  for (let i = 0; i < 8; i++) { const mg = s.maler({ kontur: 2.5 }); mg.kreis(0, 0, 12, 0xf4fafa, { n: 10 }); gi.push({ mesh: mg.mesh, ph: i / 8, g: 0.6 + rz() * 0.8, dx: rz() }); }
  ort.jeBild((t) => {
    kl.rotation.z = Math.sin(t * 0.9 + 0.6) * 0.2;
    for (const q of gi) { const u = (t * 0.55 + q.ph) % 1; q.mesh.position.set(1090 + q.dx * 60 + u * 90, DY + 120 + Math.sin(Math.PI * u) * (170 + q.g * 90), 0); const g = q.g * Math.sin(Math.PI * u) + 0.001; q.mesh.scale.set(g, g, 1); }
  });
  return ort.fertig({ mitte: [540, 400], kiste: [KX, KY + KG[1] / 2], mast: [MX, DY], tuer: [TX, DY], bug: [BX, BY], reling: [600, DY + 164], faesser: [375, 434], segel: [EX, EY] },
    { kisteGroesse: KG });
}
