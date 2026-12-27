// lamb_deck.js – Deck der Flying Lamb (abgeleitet von schiff_deck.js: eigene Form, helleres Holz, weißes Segel, Mandarinenkübel, Liegestuhl).
// opt.teil: 'seite' (Standard) Deck von der Seite, Reling, Mast mit Segel, Schafskopf am Bug (Hörner, Wolle, Schnauze – ohne Augen/Zähne),
//                   Kajüte, Mandarinenbäume in Kübeln, Robins Liegestuhl, Mandarinenkiste mit Markenzeichen (gemalt/abgeschabt)
//           'hinten' Blick von achtern über das Deck nach vorn (Planken laufen zusammen, Reling links/rechts, Mast, Bug, Horizont)
// Außenansicht des Schiffes (für Bucht/Meer-Szenen anderer Orte): export lammAussen(ort, s, x, y, scale, o) → { kn, bug, mast }
// Anker: mitte, kiste (+ kisteGroesse), liegestuhl, mast, tuer, bug, reling, mandarinen, segel
// Bewegung: Schiff schaukelt (Meer/Himmel heben und neigen sich), Wellen, Wolken, Möwen, Segel bläht sich, Flagge flattert, Mandarinenbäume wiegen,
//           Laterne pendelt, Taue schwingen, Gischt am Bug, Bug nickt.
import { Ort, himmel, wolkenZug, voegel, wellen, baum, fass, kiste, fahne, berge, dunkler, heller, mische, R, zufall, klumpen } from './bau_ort.js';
import { mod, giebelHaus } from './o2_hilf.js';
import { ellipse } from '../flach2d/form2d.js';
import { zeichen } from '../motor/markenzeichen2d.js';

const HOLZ = 0xe6c89a, HD = 0xb48656, WEISS = 0xf7f1e0, GRUEN = 0x5fa85a, MANDA = 0xf5a03a;

/** Schafskopf-Galionsfigur (ohne Augen und Zähne: nur Wolle, Schnauze mit Nüstern, Hörner, Ohr, Hals). (x, y) = Kopfmitte. */
function schafskopf(m, x, y, g = 1) {
  const k = 4 * Math.max(0.6, g);
  const wolle = [[-66, 96, 44], [-18, 122, 46], [34, 112, 42], [-92, 40, 38], [-98, -20, 34], [70, 78, 34]];
  for (const [dx, dy, r] of wolle) m.kreis(x + dx * g, y + dy * g, r * g, 0xfdfaf2, { kontur: k, n: 22 });
  for (const [dx, dy, r] of wolle) m.flach(ellipse(x + dx * g, y + dy * g, r * g, r * g, 0, 22), 0xfdfaf2);
  m.teil(ellipse(x + 10 * g, y, 108 * g, 92 * g, -0.12, 36), 0xfbf3e2, { kontur: k, schatten: 9 * g });
  m.teil(ellipse(x + 78 * g, y - 26 * g, 44 * g, 36 * g, -0.2, 24), 0xf6e2cc, { kontur: k * 0.9 });
  m.linie([[x + 60 * g, y - 44 * g], [x + 84 * g, y - 52 * g], [x + 106 * g, y - 40 * g]], 3.5 * g, 0x2a2420);
  for (const dx of [92, 104]) m.flach(ellipse(x + dx * g, y - 18 * g, 4 * g, 6 * g, 0, 8), 0x2a2420);
  m.teil([[x - 8 * g, y + 26 * g], [x - 62 * g, y + 8 * g], [x - 56 * g, y + 56 * g]], 0xf6e2cc, { kontur: k * 0.8 });     // Ohr
  for (const sx of [-1, 1]) {
    const pl = []; for (let i = 0; i <= 22; i++) { const a = 0.6 + i * 0.33, r = 50 - i * 1.9; pl.push([x + (sx * 62 - 20) * g + (sx < 0 ? -1 : 1) * Math.cos(a) * r * (sx < 0 ? 1 : 0.7) * g, y + 78 * g + Math.sin(a) * r * g]); }
    m.linie(pl, [30 * g, 12 * g], 0x15121a); m.linie(pl, [21 * g, 5 * g], 0xe8c878);
  }
}

/** Flying Lamb von außen (Seite, Bug nach rechts) in einer Schicht. (x, y) = Wasserlinie Mitte, s = Maßstab (1 = ca. 760 breit). Rumpf wiegt als Ganzes. */
export function lammAussen(ort, sc, x, y, s = 1, o = {}) {
  const kn = sc.knoten(); kn.position.set(x, y, 0); kn.scale.set(s, s, 1);
  const m = sc.maler({ kontur: 3.5, eltern: kn, dunst: o.dunst }), kw = 3.5;
  const MX = 20;
  // Heck (links) bis Bug (rechts), Wasserlinie y=0
  m.teil([[-380, 40], [-340, 130], [-250, 150], [300, 150], [380, 190], [440, 250], [420, 130], [350, 40], [250, -50], [-300, -50]], HD, { kontur: kw, glatt: 0, schatten: 10, schraffur: 16 });
  m.teil([[-340, 130], [-250, 150], [300, 150], [380, 190], [440, 250], [420, 160], [330, 100], [-300, 100]], HOLZ, { kontur: kw, schatten: 6 });
  m.linie([[-300, 100], [330, 100]], 3, 0x8a6240); for (let i = 0; i < 12; i++) m.linie([[-280 + i * 56, 100], [-280 + i * 56, 150]], 1.6, 0xb48656);
  for (let i = 0; i < 6; i++) { m.kreis(-200 + i * 90, 10, 14, 0x5a5e68, { kontur: 2.6, n: 12 }); m.kreis(-200 + i * 90, 10, 9, 0xaedaf0, { kontur: 2, n: 10 }); }
  // Reling und Heckkajüte
  const hl = []; for (let x2 = -330; x2 <= 380; x2 += 30) hl.push([x2, 175 + (x2 > 250 ? (x2 - 250) * 0.5 : 0)]); m.linie(hl, 12, 0x15121a); m.linie(hl, 7, HD);
  for (let x2 = -320; x2 <= 360; x2 += 70) m.linie([[x2, 152 + (x2 > 250 ? (x2 - 250) * 0.5 : 0)], [x2, 172 + (x2 > 250 ? (x2 - 250) * 0.5 : 0)]], 6, 0x3a2e28);
  m.rechteck(-370, 150, 150, 110, WEISS, { kontur: kw, schatten: 6, gleich: true }); m.rechteck(-380, 258, 170, 16, HD, { kontur: kw }); m.rechteck(-338, 150, 54, 82, HD, { kontur: kw * 0.8 }); m.kreis(-292, 196, 7, 0xe0b94a, { kontur: 1.4, n: 8 });
  // Mandarinenbäume
  for (const [bx, h, sd] of [[-120, 130, 3], [150, 150, 6]]) { m.teil([[bx - 24, 152], [bx + 24, 152], [bx + 28, 188], [bx - 28, 188]], 0xb4553f, { kontur: 3, schatten: 3 }); baum(m, bx, 186, h, GRUEN, { seed: sd, kontur: 3, frucht: MANDA, kroneB: 0.4, amp: 6, dick: 0.05 }); }
  // Mast, Segel, Flagge
  m.teil([[MX - 14, 152], [MX + 14, 152], [MX + 9, 640], [MX - 9, 640]], 0xb8875a, { kontur: kw, schatten: 5 });
  const sm = sc.maler({ kontur: 3.5, eltern: kn, dunst: o.dunst });
  sm.wiege((px, py) => { const v = Math.max(0, (560 - py) / 380); return [12 * v, 5 * v * v, px * 0.02, 1.3]; });
  sm.teil([[MX - 200, 560], [MX + 190, 560], [MX + 215, 350], [MX + 190, 190], [MX - 200, 190], [MX - 225, 350]], WEISS, { schatten: 8, schraffur: 24, schattenFarbe: 0xcfc4a4 });
  sm.flach(ellipse(MX, 380, 54, 54, 0, 28), 0xf5a03a, { alpha: 0.95 }); sm.flach(ellipse(MX + 2, 392, 40, 34, 0, 20), 0xfdfaf2, { alpha: 0 });
  sm.linie([[MX, 440], [MX + 22, 470], [MX + 8, 440]], 3, 0x5fa85a); sm.teil(ellipse(MX + 28, 466, 20, 10, 0.5, 10), 0x5fa85a, { kontur: 2 });
  sm.wiege(null);
  m.rechteck(MX - 215, 556, 430, 18, 0x9a6f48, { kontur: kw });
  m.linie([[MX, 640], [MX, 700]], 5, 0x3a2e28);
  const fm = sc.maler({ kontur: 3, eltern: kn, dunst: o.dunst }); const wf = fahne(fm, MX + 4, 700, 90, 50, 0xf5a03a, { kontur: 3, amp: 9, freq: 3.2 }); fm.wiege(wf); fm.kreis(MX + 48, 678, 9, 0xfdfaf2, { kontur: 0, n: 10 }); fm.wiege(null);
  // Bug mit Schafskopf (nickt leicht mit dem Schiff)
  schafskopf(m, 430, 245, 0.5);
  // Gischt am Bug
  const gi = [], r = zufall(7);
  for (let i = 0; i < 6; i++) { const mg = sc.maler({ kontur: 2, eltern: kn, ohneTon: true }); mg.kreis(0, 0, 9, 0xf4fafa, { n: 10 }); gi.push({ m: mg.mesh, ph: i / 6, g: 0.6 + r() * 0.8 }); }
  const ph = o.phase ?? 0;
  ort.jeBild((t) => {
    kn.rotation.z = Math.sin(t * 0.8 + ph) * 0.025; kn.position.y = y + Math.sin(t * 0.9 + ph + 1) * 8 * s; kn.position.x = x;
    for (const q of gi) { const u = (t * 0.7 + q.ph) % 1; q.m.position.set(430 + u * 50, 110 + Math.sin(Math.PI * u) * 70 * q.g, 0); const gg = q.g * Math.sin(Math.PI * u) + 0.001; q.m.scale.set(gg, gg, 1); }
  });
  return { kn, bug: [x + 440 * s, y + 250 * s], mast: [x + MX * s, y + 150 * s], deck: [x, y + 170 * s] };
}

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'seite', ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 400 });
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, DY = 470, HY = 900, rz = zufall(61);
  // ---- Himmel und Meer (schaukeln als Ganzes) ----
  const sh = ort.schicht(0, 0.1), kh = sh.knoten(); sh.haengeAn(kh);
  const m0 = sh.maler({ kontur: 0 });
  himmel(m0, X0 - 300, X1 + 300, HY - 300, 2900, [0xeaf6f6, 0xcdeaf4, 0xb2dcf2, 0x98ccec, 0x7cb8e4]);
  m0.flach(ellipse(1500, 1760, 140, 140, 0, 40), 0xffffff, { alpha: 0.18 }); m0.flach(ellipse(1500, 1760, 78, 78, 0, 40), 0xfffbe6);
  wolkenZug(ort, sh, [{ x: -250, y: 1780, b: 480, h: 125, v: 17, seed: 2 }, { x: 520, y: 1380, b: 520, h: 130, v: 22, seed: 5 }, { x: 1180, y: 1900, b: 420, h: 105, v: 14, seed: 7 }, { x: 60, y: 1180, b: 340, h: 78, v: 26, seed: 9 }, { x: 1000, y: 1120, b: 300, h: 66, v: 19, seed: 11 }, { x: 1500, y: 1500, b: 440, h: 105, v: 24, seed: 4 }], { kontur: 2.5 });
  voegel(ort, sh, { n: 6, y0: 1100, y1: 1700, groesse: 26, v: 75, kontur: 2, seed: 9 });
  const ss = ort.schicht(8, 0.25), ks = ss.knoten(); ss.haengeAn(ks);
  const m1 = ss.maler({ kontur: 2.5 });
  m1.rechteck(X0 - 300, 100, X1 - X0 + 600, HY - 100, 0x62b6e0, { kontur: 2.5 });
  berge(m1, 200, 700, HY, 80, 0x86b0a8, { seed: 8, n: 3, tief: 2, kontur: 2 });
  m1.wiege((x) => [16, 0, x * 0.03, 1.8]);
  for (let i = 0; i < 50; i++) { const y = HY - 14 - rz() * rz() * 200, x = X0 + rz() * (X1 - X0), w = 18 + rz() * 70; m1.linie([[x, y], [x + w, y]], 2.5, i % 3 ? 0xffffff : 0x5aa0cc); }
  m1.wiege(null);
  wellen(ss.maler({ kontur: 3 }), X0 - 300, X1 + 300, 780, 0x58a6d6, { amp: 16, len: 200, yU: 100, freq: 1.4, seed: 2 });
  wellen(ss.maler({ kontur: 3.5 }), X0 - 300, X1 + 300, 640, 0x4894ca, { amp: 24, len: 300, yU: 0, versatz: 120, freq: 1.15, phase: 2, seed: 3 });
  ort.jeBild((t) => {
    const a = Math.sin(t * 0.85) * 0.014, y = Math.sin(t * 0.85 + 1.2) * 16;
    for (const k of [kh, ks]) { k.rotation.z = a; k.position.set(540 - (540 * Math.cos(a) - 900 * Math.sin(a)), 900 - (540 * Math.sin(a) + 900 * Math.cos(a)) + y, 0); }
  });
  const A = { mitte: [540, 400] };

  if (teil === 'seite') {
    const s = ort.schicht(30, 1), m = s.maler({ kontur: 4 });
    const ry = (x) => (x > 880 ? ((x - 880) / 240) ** 2 * 170 : 0), BX = 1085, BY = 980;
    // Hals/Bugsteven hinter der Reling, Reling, Baluster
    m.teil([[960, DY - 30], [1160, DY - 30], [1150, DY + 190], [1130, BY - 150], [1110, BY - 50], [1000, BY - 60], [985, BY - 220], [965, DY + 190]], WEISS, { kontur: 4, glatt: 2, schatten: 8 });
    for (let x = 260; x <= 1150; x += 74) { const y = DY + ry(x) * 0.55; m.teil([[x - 9, y], [x + 9, y], [x + 7, y + 40], [x + 13, y + 80], [x + 7, y + 120], [x + 9, y + 150 + ry(x) * 0.45], [x - 9, y + 150 + ry(x) * 0.45], [x - 7, y + 120], [x - 13, y + 80], [x - 7, y + 40]], 0xd0a46c, { kontur: 3.5, glatt: 1, schatten: 3, schraffur: false }); }
    const hl = [], ul = []; for (let x = 246; x <= 1170; x += 36) { hl.push([x, DY + 164 + ry(x)]); ul.push([x, DY + 14 + ry(x) * 0.55]); }
    m.linie(hl, 36, 0x15121a); m.linie(hl, 27, HD); m.linie(hl.map(([x, y]) => [x, y + 7]), 5, heller(HD, 0.3)); m.linie(ul, 26, 0x15121a); m.linie(ul, 17, HD);
    schafskopf(m, BX, BY, 1);
    // Deck
    m.rechteck(X0, ort.y0 - 100, X1 - X0, DY - ort.y0 + 100, HOLZ, { kontur: 0 });
    m.linie([[X0, DY], [X1, DY]], 5, 0x15121a);
    for (let i = 1; i < 14; i++) { const y = DY - i * i * 3.2 - i * 26; m.linie([[X0, y], [X1, y]], 2 + i * 0.3, HD); for (let k = 0; k < 6; k++) { const x = X0 + ((k * 397 + i * 211) % (X1 - X0)); m.linie([[x, y], [x, y + (i * 2 + 1) * 3.2 + 26]], 2 + i * 0.2, HD); } }
    m.flach(R(X0, DY - 40, X1, DY - 3), 0xc9a26a, { art: 2 }); m.flach(R(X0, DY - 16, X1, DY - 3), 0xc9a26a);
    // Kajüte links
    const KR = 260, KH = 1010, TX = 110;
    m.rechteck(X0, DY, KR - X0, KH - DY, WEISS, { kontur: 4, schatten: 10, gleich: true, schraffur: 50 });
    for (let x = X0 + 60; x < KR; x += 60) m.linie([[x, DY], [x, KH]], 2, 0xd8cdae);
    m.flach(R(X0, KH - 60, KR, KH), 0xd8cdae);
    m.rechteck(TX - 112, DY, 224, 516, HD, { kontur: 4 }); m.rechteck(TX - 94, DY + 8, 188, 492, 0xc89a68, { kontur: 3, schatten: 6, gleich: true });
    for (const x of [-47, 0, 47]) m.linie([[TX + x, DY + 12], [TX + x, DY + 496]], 2, 0x9a7250);
    for (const y of [70, 430]) m.rechteck(TX - 94, DY + y, 60, 16, 0x4a4e58, { kontur: 2.5 });
    m.kreis(TX, DY + 370, 46, 0x5a5e68, { kontur: 3.5, n: 24 }); m.kreis(TX, DY + 370, 33, 0xaedaf0, { kontur: 3, n: 20 }); m.linie([[TX - 16, DY + 380], [TX + 8, DY + 392]], 4, 0xffffff);
    m.rechteck(TX + 50, DY + 216, 26, 60, 0x8a6a3a, { kontur: 2.5 }); m.kreis(TX + 63, DY + 246, 14, 0xe8c45a, { kontur: 3, n: 12 });
    m.kreis(-250, DY + 330, 56, 0x5a5e68, { kontur: 4, n: 28 }); m.kreis(-250, DY + 330, 42, 0xaedaf0, { kontur: 3, n: 24 }); m.linie([[-272, DY + 344], [-244, DY + 360]], 5, 0xffffff);
    m.rechteck(X0, KH, KR - X0 + 26, 34, HD, { kontur: 4, schatten: 4, gleich: true });
    for (let x = X0 + 30; x <= KR; x += 62) m.rechteck(x - 6, KH + 34, 12, 70, 0xd0a46c, { kontur: 3 });
    m.rechteck(X0, KH + 100, KR - X0 + 16, 18, HD, { kontur: 3.5 });
    for (const [x, h, sd] of [[-330, 320, 3], [-90, 360, 5], [140, 300, 7]]) { m.teil([[x - 50, KH + 34], [x + 50, KH + 34], [x + 60, KH + 100], [x - 60, KH + 100]], 0xb4553f, { kontur: 3.5, schatten: 5 }); baum(m, x, KH + 96, h, GRUEN, { seed: sd, kontur: 3.5, frucht: MANDA, kroneB: 0.36, amp: 9, dick: 0.05 }); }
    // Mast, Wanten, Segel
    const MX = 560, RY = 1960;
    m.teil([[MX - 30, DY - 30], [MX + 30, DY - 30], [MX + 20, 2330], [MX - 20, 2330]], 0xc08e5c, { kontur: 4.5, schatten: 8, gleich: true });
    for (const y of [DY + 40, 900, 1300, RY - 40]) m.rechteck(MX - 34, y, 68, 22, 0x5a5e68, { kontur: 3 });
    m.rechteck(MX - 56, DY - 44, 112, 34, HD, { kontur: 4 });
    const mt = s.maler({ kontur: 0 }), kY = (y) => Math.max(0, Math.min(1, (y - DY - 164) / (RY - 60 - DY - 164)));
    mt.wiege((x, y) => [5 * Math.sin(Math.PI * kY(y)), 0, y * 0.004, 1.4]);
    for (const xe of [330, 400, 700, 770]) { const pl = []; for (let i = 0; i <= 10; i++) pl.push([xe + (MX - xe) * (i / 10), DY + 164 + (RY - 60 - DY - 164) * (i / 10)]); mt.linie(pl, 5, 0x3a2e28); }
    for (let k = 1; k < 9; k++) { const u = k / 10; mt.linie([[330 + (MX - 330) * u, DY + 164 + (RY - 224 - DY) * u], [770 + (MX - 770) * u, DY + 164 + (RY - 224 - DY) * u]], 3, 0x4a3a30); }
    const msg = s.maler({ kontur: 4 }), SB = 430, SU = 1330;
    msg.wiege((x, y) => { const v = Math.max(0, (RY - y) / (RY - SU)), u = (x - MX) / SB; return [22 * v * (1 - u * u * 0.5), 12 * v * v, u * 1.2, 1.3]; });
    const sp = []; for (let i = 0; i <= 12; i++) sp.push([MX - SB + (2 * SB * i) / 12, RY]);
    for (let i = 0; i <= 6; i++) sp.push([MX + SB + 20 * Math.sin((Math.PI * i) / 6), RY - ((RY - SU) * i) / 6]);
    for (let i = 12; i >= 0; i--) sp.push([MX - SB + (2 * SB * i) / 12, SU - 50 * Math.sin((Math.PI * i) / 12)]);
    for (let i = 6; i >= 0; i--) sp.push([MX - SB - 20 * Math.sin((Math.PI * i) / 6), RY - ((RY - SU) * i) / 6]);
    msg.teil(sp, 0xf9f4e4, { schatten: 12, schraffur: 44, schattenFarbe: 0xd0c6a8 });
    for (const u of [-0.62, -0.2, 0.24, 0.66]) { const pl = []; for (let i = 0; i <= 8; i++) pl.push([MX + u * SB + 10 * Math.sin(i * 0.8), RY - 10 - ((RY - SU - 60) * i) / 8]); msg.linie(pl, 3, 0xd8ceb0); }
    // Emblem: große Mandarine mit Blatt und Schafwolke
    const EX = MX, EY = 1640;
    for (const [dx, dy, r] of [[-70, -30, 52], [0, -50, 62], [72, -26, 54], [-34, 20, 50], [38, 22, 50]]) msg.kreis(EX + dx, EY + dy + 40, r, 0xfdfaf2, { kontur: 4.5, n: 20 });
    for (const [dx, dy, r] of [[-70, -30, 52], [0, -50, 62], [72, -26, 54], [-34, 20, 50], [38, 22, 50]]) msg.flach(ellipse(EX + dx, EY + dy + 40, r, r, 0, 20), 0xfdfaf2);
    msg.kreis(EX, EY - 10, 94, MANDA, { kontur: 5, n: 32 }); msg.flach(ellipse(EX - 30, EY + 20, 30, 24, 0.4, 12), 0xf9c070, { alpha: 0.7 });
    msg.teil([[EX - 4, EY + 82], [EX + 60, EY + 128], [EX + 4, EY + 116]], GRUEN, { kontur: 4, glatt: 1 }); msg.linie([[EX, EY + 84], [EX + 2, EY + 100]], 5, 0x3a2e28);
    msg.wiege(null);
    m.rechteck(MX - SB - 40, RY - 10, 2 * SB + 80, 30, 0x9a6f48, { kontur: 4 });
    const mk = s.maler({ kontur: 4 });
    mk.rechteck(MX - SB - 40, RY - 10, 2 * SB + 80, 30, 0x9a6f48, { schatten: 4, gleich: true });
    for (const u of [-0.8, -0.4, 0, 0.4, 0.8]) mk.rechteck(MX + u * SB - 7, RY - 24, 14, 50, 0x3a2e28, { kontur: 2.5 });
    mk.teil([[MX - 86, 2110], [MX + 86, 2110], [MX + 70, 2030], [MX - 70, 2030]], 0xd0a46c, { schatten: 6 });
    for (const x of [-44, 0, 44]) mk.linie([[MX + x, 2034], [MX + x * 1.2, 2108]], 2.5, 0x9a7250); mk.rechteck(MX - 92, 2104, 184, 18, HD, {});
    mk.linie([[MX, 2330], [MX, 2430]], 7, 0x3a2e28);
    const wf = fahne(mk, MX + 4, 2430, 130, 76, 0xf5a03a, { kontur: 3.5, amp: 12, freq: 3.4 }); mk.wiege(wf); mk.kreis(MX + 62, 2394, 14, 0xfdfaf2, { kontur: 3, n: 14 }); mk.wiege(null);
    // Liegestuhl (Robin), Fässer, Kiste mit Markenzeichen, Taurolle
    const LX = 900, LY = 410;
    mk.linie([[LX - 90, LY], [LX - 30, LY + 110]], 12, 0x15121a); mk.linie([[LX - 90, LY], [LX - 30, LY + 110]], 7, HD);
    mk.linie([[LX + 80, LY], [LX + 20, LY + 92]], 12, 0x15121a); mk.linie([[LX + 80, LY], [LX + 20, LY + 92]], 7, HD);
    mk.teil([[LX - 70, LY + 100], [LX + 80, LY + 70], [LX + 100, LY + 86], [LX - 60, LY + 118]], 0x3f6a8a, { kontur: 3.5, schatten: 3, schraffur: false });
    mk.teil([[LX - 66, LY + 108], [LX - 118, LY + 214], [LX - 150, LY + 202], [LX - 100, LY + 96]], 0x3f6a8a, { kontur: 3.5, schatten: 3, schraffur: false });
    for (let i = 0; i < 6; i++) mk.linie([[LX - 60 + i * 24, LY + 100 - i * 5], [LX - 60 + i * 24, LY + 118 - i * 5]], 2, 0xf0e8d8);
    mk.linie([[LX - 150, LY + 202], [LX - 150, LY]], 9, 0x15121a); mk.linie([[LX - 150, LY + 202], [LX - 150, LY]], 5, HD);
    fass(mk, 380, 440, 160, 230, {}); fass(mk, 505, 428, 150, 212, { holz: 0x8a6444 });
    const KX = 1060, KY = 432, KG = [160, 150];
    kiste(mk, KX, KY, KG[0], KG[1], { holz: 0xc89a64 });
    for (let i = 0; i < 4; i++) mk.teil(ellipse(730, 410 + i * 9, 54 - i * 3, 15, 0, 20), i % 2 ? 0xd8c090 : 0xc8ae7a, { kontur: 3 });
    for (const [dx, dy] of [[-40, 150], [-10, 150], [24, 148], [-24, 124], [8, 122], [-8, 98]]) mk.kreis(KX + dx, KY + dy - 6, 17, MANDA, { kontur: 3, n: 14 });
    s.gruppe.add(zeichen(b, { art: 'gemalt', x: KX, y: KY + 62, breite: 110, ordnung: 5000, farbe: 0xf4ecd6, grund: 0xc89a64, dreh: -0.02 }));
    // Laterne, Gischt
    const kl = s.knoten(); kl.position.set(240, DY + 470, 0);
    mk.linie([[204, DY + 470], [246, DY + 470]], 6, 0x3a2e28);
    const ml = s.maler({ kontur: 3, eltern: kl });
    ml.linie([[0, 0], [0, -30]], 3, 0x3a2e28); ml.rechteck(-18, -42, 36, 12, 0x3a3432, {}); ml.teil([[-15, -42], [15, -42], [19, -92], [-19, -92]], 0xf0dc9c, {}); ml.rechteck(-20, -102, 40, 10, 0x3a3432, {});
    const gi = [];
    for (let i = 0; i < 8; i++) { const mg = s.maler({ kontur: 2.5 }); mg.kreis(0, 0, 12, 0xf4fafa, { n: 10 }); gi.push({ mesh: mg.mesh, ph: i / 8, g: 0.6 + rz() * 0.8, dx: rz() }); }
    ort.jeBild((t) => {
      kl.rotation.z = Math.sin(t * 0.9 + 0.6) * 0.2;
      for (const q of gi) { const u = (t * 0.55 + q.ph) % 1; q.mesh.position.set(1190 + q.dx * 60 + u * 90, DY + 120 + Math.sin(Math.PI * u) * (170 + q.g * 90), 0); const g = q.g * Math.sin(Math.PI * u) + 0.001; q.mesh.scale.set(g, g, 1); }
    });
    Object.assign(A, { kiste: [KX, KY + KG[1] / 2], kisteGroesse: KG, liegestuhl: [LX - 20, LY + 20], mast: [MX, DY], tuer: [TX, DY], bug: [BX, BY], reling: [700, DY + 164], mandarinen: [-90, KH + 100], segel: [EX, EY] });
  }

  if (teil === 'hinten') {
    // Blick von achtern nach vorn: Fluchtpunkt F = (540, 760). Deck als Trapez, Reling links/rechts, Mast in der Mitte, Bug mit Schafskopf klein am Horizont.
    const s = ort.schicht(30, 1), m = s.maler({ kontur: 4 }), FX = 540, FY = 880;
    const kante = (x0, y0, u) => [FX + (x0 - FX) * (1 - u), FY + (y0 - FY) * (1 - u)];
    m.teil([[FX - 70, FY], [FX + 70, FY], [FX + 1500, -420], [FX - 1500, -420]], HOLZ, { kontur: 4, schatten: 0 });
    for (let i = -9; i <= 9; i++) m.linie([[FX + i * 7, FY], [FX + i * 150, -420]], 2.4, HD);
    for (let k = 1; k < 18; k++) { const u = 1 - 1 / (1 + k * 0.5), y = FY - (FY + 420) * u * 1.0; const w = 70 + (1500 - 70) * u; m.linie([[FX - w, y], [FX + w, y]], 1.6 + u * 3, HD); }
    for (const sg of [-1, 1]) {   // Reling: Wand mit Handlauf, Baluster in Perspektive
      m.teil([[FX + sg * 70, FY], [FX + sg * 1500, -420], [FX + sg * 1500, 700], [FX + sg * 70, FY + 150]], 0xf3ead4, { kontur: 4, schatten: 6 });
      m.linie([[FX + sg * 70, FY + 150], [FX + sg * 1500, 700]], 30, 0x15121a); m.linie([[FX + sg * 70, FY + 150], [FX + sg * 1500, 700]], 20, HD);
      for (let k = 1; k < 9; k++) { const u = k * k / 90, p = kante(FX + sg * 1500, -420, 1 - u), p2 = kante(FX + sg * 1500, 700, 1 - u); m.linie([p, [p[0], p[1] + (p2[1] - p[1]) * 0.55]], 3 + u * 20, 0xd0a46c); }
    }
    // Mast mit Segel (von hinten: Segel als schmale weiße Fläche mit Rundung)
    m.rechteck(FX - 20, FY, 40, 900, 0xc08e5c, { kontur: 4.5, schatten: 6 });
    const sg = s.maler({ kontur: 4 }); sg.wiege((x, y) => [10 * Math.max(0, (y - FY) / 800), 0, y * 0.01, 1.2]);
    sg.teil([[FX - 300, FY + 200], [FX + 300, FY + 200], [FX + 330, FY + 640], [FX + 240, FY + 830], [FX - 240, FY + 830], [FX - 330, FY + 640]], 0xf9f4e4, { schatten: 14, schraffur: 40, schattenFarbe: 0xd0c6a8 }); sg.wiege(null);
    m.rechteck(FX - 360, FY + 820, 720, 22, 0x9a6f48, { kontur: 4 });
    // Bug klein am Horizont: Schafskopf
    schafskopf(m, FX + 10, FY + 36, 0.22);
    // Mandarinenbäume links und rechts am Deckrand, Kisten, Liegestuhl rechts
    for (const [x, h, sd, side] of [[FX - 330, 230, 3, -1], [FX + 360, 240, 8, 1]]) { m.teil([[x - 40, 110], [x + 40, 110], [x + 46, 170], [x - 46, 170]], 0xb4553f, { kontur: 3.5, schatten: 4 }); baum(m, x, 166, h, GRUEN, { seed: sd, kontur: 3.5, frucht: MANDA, kroneB: 0.4, amp: 8, dick: 0.05 }); }
    kiste(m, FX + 200, 80, 150, 140, { holz: 0xc89a64 });
    const sv = ort.schicht(70, 1.1), mv = sv.maler({ kontur: 4 });
    mv.teil([[FX - 90, -420], [FX + 90, -420], [FX + 60, 120], [FX - 60, 120]], 0xe6c89a, { kontur: 0 }); // Deck vorn
    const hlm = s.maler({ kontur: 0 }); const gi = [];
    ort.jeBild((t) => { /* Bug nickt */ });
    Object.assign(A, { mitte: [FX, 120], mast: [FX, FY], bug: [FX + 10, FY + 36], kiste: [FX + 200, 80], mandarinen: [FX - 330, 166], reling: [FX - 500, 300], segel: [FX, FY + 500] });
  }
  return ort.fertig(A, { kisteGroesse: A.kisteGroesse });
}
