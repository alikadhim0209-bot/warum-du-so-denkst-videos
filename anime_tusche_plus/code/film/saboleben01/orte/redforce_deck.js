// redforce_deck.js – Die Red Force (Shanks' Schiff) für ruffyleben01. Drei Ansichten über opt.teil:
//   'deck'   (Standard) Deck von der Seite: dunkle Planken, Reling mit Ausblick auf den Hafen von Fuschia, Hauptmast mit Segel und Flagge, Achterdeck mit Tür,
//            Fässer (eines mit eingebranntem „ani.verse 22“), Kisten, Ankerwinde, Ankertau am Kranbalken, Laufplanke, Drachenkopf am Bug, Laternen.
//   'bug'    Bug von schräg unten (Startbild A01/P04): Bugplanke auf der der Junge steht, riesiger Drachenkopf, Segel und Flagge über ihm, Hafen ganz klein.
//   'aussen' Schiff ganz von der Seite im Hafen von Fuschia (fuschia_hafen.js mit opt.schiff = true): Rumpf, Algen/Muscheln, Segel, Steg davor.
// opt.zeit: 'tag' (später Vormittag, Standard) | 'morgen' | 'abend' (Laternen an).   boden = 400 (deck) / 600 (bug).
// Anker deck: mitte [540,400], mast [540,470], kiste, fass [300,400] (mit Markenzeichen), faesser, ankertau [1430,430], anker [1500,440], planke [880,400], reling [600,634], bug [1500,400], tuer [-640,400] (Achterdeck), winde [1180,400].
// Anker bug: bugplanke [540,600], drache [1150,860], segel, flagge.
// Bewegung: das Schiff schaukelt (Meer/Horizont/Himmel dahinter heben und neigen sich), Segel bläht sich, Flagge/Wimpel flattern, Taue schwingen, Wellen wogen und klatschen an den Rumpf,
//   Möwen, Wolken, Windmühlen drehen, Laternen pendeln, Crew im Hintergrund (Schrubber, Fass tragen, Hammer), Ausguck späht, Dorf winkt.
import { Ort, himmel, wolkenZug, voegel, wellen, huegel, baum, rauch, kiste, fass, fahne, schrift, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { mann, giebelhaus, muehle, segelboot, planken, seil, poller, mod, sm } from './o1_teile.js';
import { drachenKopf, flagge, FARBE as F } from './o1_schiff.js';
import { baue as baueHafen } from './fuschia_hafen.js';
import { zeichen } from '../motor/markenzeichen2d.js';

const ZEITEN = {
  tag: { himmel: [0xe2f1f4, 0xc8e6f2, 0xaedaf0, 0x96caea, 0x80bae2], meer: [0x6fb8de, 0x5aa6d4, 0x4a94c8, 0x3c82b8], du: 0xd2e4ee, wolke: 0xffffff, ws: undefined, ton: null, sonne: [250, 1800, 80, 0xfffbe6], gras: 0x8cc47c },
  morgen: { himmel: [0xfde8c8, 0xf7dcc4, 0xe0dcdc, 0xbcd6ea, 0x98c4e6], meer: [0x7cbadc, 0x66a8d0, 0x5496c4, 0x4484b4], du: 0xe8dcd0, wolke: 0xfff0e0, ws: 0xe8b8a8, ton: [0xf6d2a8, 0.1], sonne: [900, 1250, 90, 0xfff0c8], gras: 0x86bc74 },
  abend: { himmel: [0xfde2a8, 0xf9c08e, 0xef9f88, 0xcc8ea4, 0x9d84b4], meer: [0xe8a48a, 0xcf8a86, 0xa8708a, 0x805c84], du: 0xf2b494, wolke: 0xffe6d2, ws: 0xe6a298, ton: [0xe87a4c, 0.2], sonne: [300, 1300, 120, 0xfff0c4], gras: 0x86b468 },
};

/** Himmel + Hafen-Kulisse (schaukelt als Ganzes). Rückgabe: Knoten-Liste für das Schaukeln. */
function kulisse(ort, Z, X0, X1, o = {}) {
  const HY = o.hy ?? 900, rz = zufall(43), DU = Z.du;
  const sh = ort.schicht(0, 0.1), kh = sh.knoten(); sh.haengeAn(kh);
  const m0 = sh.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 300, X1 + 300, HY - 300, 2900, Z.himmel);
  const so = Z.sonne; m0.flach(ellipse(so[0], so[1], so[2] * 1.9, so[2] * 1.9, 0, 40), 0xffffff, { alpha: 0.16 }); m0.flach(ellipse(so[0], so[1], so[2], so[2], 0, 40), so[3]);
  wolkenZug(ort, sh, [{ x: -900, y: 1780, b: 480, h: 125, v: 17, seed: 2 }, { x: -100, y: 1380, b: 520, h: 130, v: 22, seed: 5 }, { x: 900, y: 1900, b: 420, h: 105, v: 14, seed: 7 }, { x: 60, y: 2100, b: 340, h: 78, v: 26, seed: 9 }, { x: 1300, y: 1560, b: 300, h: 66, v: 19, seed: 11 }, { x: 1900, y: 1700, b: 440, h: 105, v: 24, seed: 4 }, { x: 600, y: 2300, b: 420, h: 90, v: 18, seed: 12 }], { farbe: Z.wolke, schattenFarbe: Z.ws, kontur: 2.5 });
  voegel(ort, sh, { n: 6, y0: 1100, y1: 1800, groesse: 28, v: 75, kontur: 2, seed: 9 });
  const ss = ort.schicht(8, 0.25), ks = ss.knoten(); ss.haengeAn(ks);
  const m1 = ss.maler({ kontur: 2.5 });
  m1.rechteck(X0 - 300, 100, X1 - X0 + 600, HY - 100, Z.meer[0], { kontur: 2.5 });
  m1.wiege((x) => [16, 0, x * 0.03, 1.8]);
  for (let i = 0; i < 90; i++) { const y = HY - 14 - rz() * rz() * 220, x = X0 + rz() * (X1 - X0), w = 18 + rz() * 70; m1.linie([[x, y], [x + w, y]], 2.5, i % 3 ? 0xffffff : dunkler(Z.meer[0], 0.18)); }
  m1.wiege(null);
  // Küste von Fuschia mit drei Windmühlen, Häusern, Steg und kleinen Booten – weit hinter der Reling
  const mk = ss.maler({ kontur: 2.5, dunst: [DU, 0.3] });
  const hf = (x) => HY - 8 + 90 * Math.exp(-(((x - 1100) / 700) ** 2)) + 30 * Math.exp(-(((x + 400) / 300) ** 2));
  huegel(mk, hf, X0 + 300, X1 - 200, HY - 60, Z.gras, { kontur: 2.5 });
  for (const [x, h, p] of [[300, 170, 0.4], [900, 215, 1.7], [1500, 185, 2.8]]) muehle(ort, ss, x, hf(x) - 2, h, { tempo: 0.38, phase: p, dunst: [DU, 0.25], kontur: 2.5 });
  for (const [x, b, c] of [[560, 150, 0xb4553f], [700, 130, 0x8a6e5c], [1180, 150, 0x9a4a3a], [1300, 130, 0xa8503e], [1700, 140, 0x8a5a48], [120, 130, 0xb4553f]]) giebelhaus(mk, x, hf(x) - 2, b, b * 0.55, { kontur: 2.2, dach: c, dachH: b * 0.5, kamin: false, tuer: 0.2, fenster: [-0.55] });
  mk.linie([[420, HY - 6], [560, HY - 14], [760, HY - 10], [900, HY - 14]], 5, 0xb48a5a);
  for (const [x, k] of [[-300, 0], [1900, 1]]) baum(mk, x, hf(x) - 2, 200, 0x6aa862, { seed: 4 + k, kontur: 2.5 });
  rauch(ort, ss, 1180 + 36, hf(1180) + 120, { groesse: 0.4, hoehe: 150, drift: 30, dauer: 7, n: 4, dunst: [DU, 0.3] });
  const sb = segelboot(ss, { groesse: 0.9, dunst: [DU, 0.35] });
  ort.jeBild((t) => { sb.position.set(X0 + 400 + ((t * 9) % 2000), HY - 36 + Math.sin(t * 1.3) * 2.5, 0); sb.rotation.z = Math.sin(t * 1.3) * 0.04; });
  mann(ort, ss, 520, HY - 4, 52, { tun: 'winken', hemd: 0xf0e8d0, dunst: [DU, 0.25] });                                   // Dorf winkt
  mann(ort, ss, 560, HY - 4, 48, { tun: 'winken', phase: 1.1, hemd: 0xc8584a, dunst: [DU, 0.25] });
  mann(ort, ss, 800, HY - 6, 50, { tun: 'tragen', last: 'netz', weg: 160, tempo: 0.7, hemd: 0x8a9ab8, dunst: [DU, 0.25] });   // zwei Fischer tragen ein Netz über den Steg
  mann(ort, ss, 830, HY - 6, 50, { tun: 'tragen', last: 'kiste', weg: 160, tempo: 0.7, phase: 0.3, hemd: 0xd8a85a, dunst: [DU, 0.25] });
  wellen(ss.maler({ kontur: 3 }), X0 - 300, X1 + 300, 780, Z.meer[1], { amp: 16, len: 200, yU: 100, freq: 1.4, seed: 2 });
  wellen(ss.maler({ kontur: 3.5 }), X0 - 300, X1 + 300, 640, Z.meer[2], { amp: 24, len: 300, yU: 0, versatz: 120, freq: 1.15, phase: 2, seed: 3 });
  ss.haengeAn(null); sh.haengeAn(null);
  ort.jeBild((t) => {
    const a = Math.sin(t * 0.9) * (o.neigung ?? 0.014), y = Math.sin(t * 0.9 + 1.2) * (o.hub ?? 16);
    for (const k of [kh, ks]) { k.rotation.z = a; k.position.set(540 - (540 * Math.cos(a) - HY * Math.sin(a)), HY - (540 * Math.sin(a) + HY * Math.cos(a)) + y, 0); }
  });
}

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'deck';
  if (teil === 'aussen') return baueHafen(b, { ...opt, schiff: true });
  const Z = ZEITEN[opt.zeit] ?? ZEITEN.tag, abend = opt.zeit === 'abend';
  const ort = new Ort(b, { breite: 3500, hoehe: 2800, boden: teil === 'bug' ? 600 : 400, ton: Z.ton });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, rz = zufall(19);
  const HOLZ = 0xa06c44, HD = 0x6a4328, HH = 0xc08a58;
  if (teil === 'bug') return bug(ort, b, Z, abend, X0, X1);
  // ================================================================ DECK
  kulisse(ort, Z, X0, X1, { hy: 900 });
  const DY = 470, s = ort.schicht(30, 1), m = s.maler({ kontur: 4 });
  // Reling hinten (Baluster, Handlauf), steigt zum Bug an
  const ry = (x) => (x > 1200 ? ((x - 1200) / 900) ** 1.6 * 150 : 0);
  for (let x = -330; x <= 2200; x += 74) {
    if (x > 760 && x < 1000) continue;                                                              // Lücke für die Laufplanke
    const y = DY + ry(x) * 0.55;
    m.teil([[x - 9, y], [x + 9, y], [x + 7, y + 40], [x + 13, y + 80], [x + 7, y + 120], [x + 9, y + 150 + ry(x) * 0.45], [x - 9, y + 150 + ry(x) * 0.45], [x - 7, y + 120], [x - 13, y + 80], [x - 7, y + 40]], mische(HD, HH, 0.35), { kontur: 3.5, glatt: 1, schatten: 3, schraffur: false });
  }
  const seg = (x0, x1) => { const hl = [], ul = []; for (let x = x0; x <= x1; x += 36) { hl.push([x, DY + 164 + ry(x)]); ul.push([x, DY + 14 + ry(x) * 0.55]); } m.linie(hl, 36, 0x15121a); m.linie(hl, 27, HD); m.linie(hl.map(([x, y]) => [x, y + 7]), 5, heller(HD, 0.3)); m.linie(ul, 26, 0x15121a); m.linie(ul, 17, HD); };
  seg(-340, 760); seg(1000, 2200);
  for (const x of [748, 1012]) m.rechteck(x - 16, DY, 32, 190, dunkler(HD, 0.1), { kontur: 3.5, schatten: 4, schraffur: false });    // Pfosten der Planken-Lücke
  seil(m, [748, DY + 150], [1012, DY + 150], { durchhang: 30, w: 6 });                                                            // Sicherungstau quer
  // Deck (Planken längs, dunkel), Schatten unter Reling
  planken(m, X0, ort.y0 - 100, X1, DY, HOLZ, { bh: 46, kontur: 0, seed: 7, linie: 3, kontrast: 0.4 });
  m.linie([[X0, DY], [X1, DY]], 5, 0x15121a);
  m.flach(R(X0, DY - 36, X1, DY - 4), dunkler(HOLZ, 0.2), { art: 2 });
  // Laufplanke (liegt auf dem Deck zur Lücke, ragt aus dem Schiff hinaus)
  m.teil([[760, 360], [1000, 360], [1000, DY - 6], [760, DY - 6]], HH, { kontur: 4, schatten: 5, schraffur: false });
  for (const y of [395, 430]) m.linie([[760, y], [1000, y]], 2.4, HD);
  // Achterdeck (links): Kajüte mit Tür, Fenstern, Treppe
  const KR = -260, KH = 1000, TX = -640;
  m.rechteck(X0, DY, KR - X0, KH - DY, mische(HOLZ, 0xe8dcc0, 0.4), { kontur: 4, schatten: 12, schraffur: 50, gleich: true });
  for (let x = X0 + 56; x < KR; x += 56) m.linie([[x, DY], [x, KH]], 2.2, dunkler(HOLZ, 0.25));
  m.rechteck(X0, KH - 60, KR - X0, 60, HD, { kontur: 4 });
  m.rechteck(TX - 120, DY, 240, 520, HD, { kontur: 4 }); m.rechteck(TX - 100, DY + 8, 200, 496, mische(HOLZ, HD, 0.3), { kontur: 3, schatten: 6, schraffur: false, gleich: true });
  for (const x of [-50, 0, 50]) m.linie([[TX + x, DY + 12], [TX + x, DY + 500]], 2.2, dunkler(HD, 0.3));
  for (const y of [80, 430]) { m.rechteck(TX - 100, DY + y, 66, 16, 0x4a4e58, { kontur: 2.5 }); }
  m.rechteck(TX + 56, DY + 220, 24, 58, 0x8a6a3a, { kontur: 2.5 }); m.kreis(TX + 68, DY + 250, 14, F.gold, { kontur: 3, n: 12 });
  for (const wx of [-960, -380]) { m.kreis(wx, DY + 340, 56, 0x5a5e68, { kontur: 4, n: 28 }); m.kreis(wx, DY + 340, 42, 0xaedaf0, { kontur: 3, n: 24 }); m.linie([[wx - 22, DY + 352], [wx + 4, DY + 368]], 4, 0xffffff); }
  m.rechteck(X0, KH, KR - X0 + 28, 34, HD, { kontur: 4, schatten: 4, gleich: true });
  for (let x = X0 + 30; x <= KR; x += 62) m.rechteck(x - 6, KH + 34, 12, 70, mische(HD, HH, 0.3), { kontur: 3 });
  m.rechteck(X0, KH + 100, KR - X0 + 16, 18, HD, { kontur: 3.5 });
  // Treppe zum Achterdeck (Stufen)
  for (let i = 0; i < 4; i++) m.rechteck(KR - 4 + i * 0, DY - 6 + i * 0, 0, 0, HD, {});
  // Hauptmast mit Wanten, Segel (bläht sich), Flagge
  const MX = 540, RY = 2150;
  m.teil([[MX - 34, DY - 30], [MX + 34, DY - 30], [MX + 22, 2560], [MX - 22, 2560]], mische(HH, HOLZ, 0.4), { kontur: 4.5, schatten: 9, gleich: true, schraffur: false });
  for (const y of [DY + 40, 900, 1300, 1700, RY - 40]) m.rechteck(MX - 38, y, 76, 22, 0x4a4e58, { kontur: 3 });
  m.rechteck(MX - 62, DY - 46, 124, 36, HD, { kontur: 4 });
  const mt = s.maler({ kontur: 0 });
  mt.wiege((x, y) => { const k = Math.sin(Math.PI * Math.max(0, Math.min(1, (y - DY - 164) / (RY - 60 - DY - 164)))); return [5 * k, 0, y * 0.004, 1.4]; });
  for (const xe of [250, 330, 750, 830]) { const pl = []; for (let i = 0; i <= 10; i++) pl.push([xe + (MX - xe) * (i / 10), DY + 164 + (RY - 60 - DY - 164) * (i / 10)]); mt.linie(pl, 5, 0x3a2e28); }
  for (let k = 1; k < 10; k++) { const u = k / 11; mt.linie([[250 + (MX - 250) * u, DY + 164 + (RY - 224 - DY) * u], [830 + (MX - 830) * u, DY + 164 + (RY - 224 - DY) * u]], 3, 0x4a3a30); }
  const msg = s.maler({ kontur: 4 }), SB = 470, SU = 1330;
  msg.wiege((x, y) => { const v = Math.max(0, (RY - y) / (RY - SU)), u = (x - MX) / SB; return [26 * v * (1 - u * u * 0.5), 12 * v * v, u * 1.2, 1.3]; });
  const sp = []; for (let i = 0; i <= 12; i++) sp.push([MX - SB + (2 * SB * i) / 12, RY]);
  for (let i = 0; i <= 6; i++) sp.push([MX + SB + 22 * Math.sin((Math.PI * i) / 6), RY - ((RY - SU) * i) / 6]);
  for (let i = 12; i >= 0; i--) sp.push([MX - SB + (2 * SB * i) / 12, SU - 56 * Math.sin((Math.PI * i) / 12)]);
  for (let i = 6; i >= 0; i--) sp.push([MX - SB - 22 * Math.sin((Math.PI * i) / 6), RY - ((RY - SU) * i) / 6]);
  msg.teil(sp, F.segel, { schatten: 14, schraffur: 48, schattenFarbe: F.segelS });
  for (const u of [-0.7, -0.34, 0.02, 0.38, 0.72]) { const pl = []; for (let i = 0; i <= 8; i++) pl.push([MX + u * SB + 10 * Math.sin(i * 0.8), RY - 10 - ((RY - SU - 60) * i) / 8]); msg.linie(pl, 3, 0xd8ceb0); }
  for (const [x, y, w, h] of [[MX - 180, 1650, 120, 90], [MX + 130, 1520, 100, 110]]) { msg.teil([[x, y], [x + w, y + 8], [x + w - 6, y + h], [x + 4, y + h - 8]], mische(F.segel, 0xc8a878, 0.35), { kontur: 2.5 }); msg.linie([[x + 6, y + 12], [x + w - 12, y + 18]], 2, 0x8a7448, { art: 0 }); }   // Flicken
  msg.wiege(null);
  const mk = s.maler({ kontur: 4 });
  mk.rechteck(MX - SB - 40, RY - 12, 2 * SB + 80, 32, 0x7a5638, { kontur: 4, schatten: 4, gleich: true });
  for (const u of [-0.8, -0.4, 0, 0.4, 0.8]) mk.rechteck(MX + u * SB - 7, RY - 28, 14, 54, 0x3a2e28, { kontur: 2.5 });
  mk.teil([[MX - 90, 2330], [MX + 90, 2330], [MX + 72, 2250], [MX - 72, 2250]], HH, { schatten: 6 });                                  // Krähennest
  for (const x of [-46, 0, 46]) mk.linie([[MX + x, 2254], [MX + x * 1.2, 2328]], 2.5, HD); mk.rechteck(MX - 96, 2324, 192, 18, HD, {});
  mk.linie([[MX, 2560], [MX, 2660]], 8, 0x3a2e28);
  flagge(mk, MX + 4, 2660, 190, 110);
  const wi = mann(ort, s, MX + 10, 2338, 96, { tun: 'spaehen', hemd: 0xe8d8b0, haar: 0x2a2420, spiegel: false }); // Ausguck im Krähennest
  // Fässer, Kisten, Taurollen, Ankerwinde, Kranbalken mit Ankertau, Anker
  const mf = s.maler({ kontur: 4 });
  fass(mf, 300, 392, 170, 236, { holz: 0x9a6a44 }); fass(mf, 452, 380, 150, 214, { holz: 0x8a5a3a }); fass(mf, 1030, 388, 150, 214, { holz: 0x7a5236 });
  kiste(mf, 690, 396, 150, 150, {}); kiste(mf, 1230, 394, 120, 120, { holz: 0xa07848 });
  for (let i = 0; i < 4; i++) mf.teil(ellipse(560, 372 + i * 9, 60 - i * 3, 17, 0, 20), i % 2 ? 0xd8c090 : 0xc8ae7a, { kontur: 3 });   // Tau-Rolle
  mf.rechteck(1140, 396, 80, 88, 0x4a4e58, { kontur: 4, schatten: 4, schraffur: false }); mf.rechteck(1124, 470, 112, 34, 0x3a3e48, { kontur: 4 }); mf.linie([[1150, 440], [1240, 440]], 7, 0xc8b078);  // Ankerwinde
  const KB = 1470;
  mf.teil([[KB - 140, 1010], [KB + 90, 1010], [KB + 90, 1060], [KB - 140, 1060]], HD, { kontur: 4, schatten: 5, schraffur: false });                         // Kranbalken
  mf.linie([[KB - 120, 1010], [KB - 20, DY + 170]], 18, HD); mf.linie([[KB - 120, 1010], [KB - 20, DY + 170]], 10, mische(HD, HH, 0.3));
  const rope = [[KB, 1010], [KB + 4, 880], [KB - 4, 700], [KB + 3, 520], [KB, 440]];
  mf.linie(rope, 26, 0x15121a); mf.linie(rope, 18, 0xc8b078);
  for (let i = 0; i < 18; i++) { const y = 440 + i * 31; mf.linie([[KB - 8, y], [KB + 8, y + 12]], 2.4, 0x8a7448); }                                          // Tau gedreht
  mf.kreis(KB, 1010, 22, 0x4a4e58, { kontur: 3.5, n: 14 });
  for (let i = 0; i < 4; i++) mf.teil(ellipse(KB, 392 + i * 11, 80 - i * 4, 22, 0, 20), i % 2 ? 0xd8c090 : 0xc8ae7a, { kontur: 3.5 });                      // aufgerolltes Tau am Fuß
  const ak = [[1560, 400], [1560, 520], [1520, 530], [1600, 530], [1560, 520]];
  mf.linie([[1680, 410], [1680, 560]], 22, 0x2a2e36); mf.linie([[1640, 556], [1720, 556]], 16, 0x2a2e36); mf.teil(ellipse(1680, 576, 22, 22, 0, 14), 0x2a2e36, { kontur: 3 });
  mf.teil([[1600, 400], [1680, 380], [1760, 400], [1740, 424], [1680, 408], [1620, 424]], 0x2a2e36, { kontur: 3.5, schatten: 4, schraffur: false });         // Anker (liegt)
  // Drachenkopf ragt über die Bugreling (rechts)
  drachenKopf(mf, 2020, DY + 40, 1.7);
  // Markenzeichen: in den Deckel/Rumpf des Fasses eingebrannt (dunkler als das Holz, folgt der Wölbung)
  const fz = zeichen(b, { art: 'gebrannt', x: 300, y: 392 + 112, breite: 100, ordnung: 5000, farbe: 0x2e1a0c }); fz.scale.x = 0.9; s.gruppe.add(fz);
  // Laternen am Achterdeck (pendeln; abends glühen sie)
  const lat = [];
  for (const [x, y] of [[-170, 900], [60, 1500]]) { const k = s.knoten(); k.position.set(x, y, 0); const ml = s.maler({ eltern: k, kontur: 3 }); ml.linie([[0, 0], [0, 60]], 3, 0x3a2e28); ml.rechteck(-18, -42, 36, 12, 0x3a3432, {}); ml.teil([[-15, -42], [15, -42], [19, -92], [-19, -92]], 0xffe9a6, {}); ml.rechteck(-20, -102, 40, 10, 0x3a3432, {}); if (abend) ml.flach(ellipse(0, -68, 70, 70, 0, 22), 0xffe6a0, { alpha: 0.2 }); lat.push(k); }
  // Mast-Wimpel, Möwe auf der Reling
  const mw = s.maler({ kontur: 3 }), gx = 2150, gk = s.knoten(); gk.position.set(gx, DY + 330, 0);
  // Gischt am Rumpf (hinter der Reling spritzt Wasser hoch – kleine Tropfen)
  const gi = [];
  for (let i = 0; i < 8; i++) { const mg = s.maler({ kontur: 2.5 }); mg.kreis(0, 0, 11, 0xf4fafa, { n: 10 }); gi.push({ mesh: mg.mesh, ph: i / 8, g: 0.6 + rz() * 0.8, dx: rz() }); }
  ort.jeBild((t) => {
    lat.forEach((k, i) => { k.rotation.z = Math.sin(t * 0.9 + i) * 0.14; });
    for (const q of gi) { const u = (t * 0.55 + q.ph) % 1; q.mesh.position.set(1900 + q.dx * 80 + u * 100, DY + 190 + Math.sin(Math.PI * u) * (160 + q.g * 80), 0); const g = q.g * Math.sin(Math.PI * u) + 0.001; q.mesh.scale.set(g, g, 1); }
  });
  // Crew im Hintergrund (an der Reling, klein) – jeder mit Rolle
  const sl = ort.schicht(32, 1);
  mann(ort, sl, -120, 500, 190, { tun: 'fegen', hemd: 0xc8584a, haar: 0x2a2420, hut: 0xd8c070 });       // Deckschrubber
  mann(ort, sl, 1320, 500, 190, { tun: 'hammer', hemd: 0x8a9ab8, haar: 0x6a4a2a });
  mann(ort, sl, 1700, 504, 188, { tun: 'tragen', last: 'kiste', weg: 400, tempo: 0.8, hemd: 0xd8a85a, haar: 0x3a2a1a });
  mann(ort, sl, 2000, 500, 190, { tun: 'ducken', hemd: 0x6a8a5a, haar: 0x2a2420 });
  // Hafenzeug außerhalb der Planken-Lücke: Steg-Ende mit Poller (sichtbar durch die Lücke)
  const sd = ort.schicht(26, 1), md = sd.maler({ kontur: 3.5 });
  md.rechteck(780, DY, 200, 150, 0x6a5a48, { kontur: 3 }); poller(md, 880, DY + 10, 70);
  // Vordergrund: Wellenschaum unten wenn Kamera tief, Taue
  const sv = ort.schicht(84, 1.08), mv = sv.maler({ kontur: 4.5 });
  seil(mv, [-400, 20], [300, 40], { durchhang: 30, w: 9 }); fass(mv, 1500, -90, 190, 250, { kontur: 5, holz: 0x7a5236 }); kiste(mv, 1780, -70, 180, 150, { kontur: 5, holz: 0x8a6240 });
  voegel(ort, ort.schicht(85, 1.05), { n: 2, y0: 700, y1: 1100, groesse: 40, v: 90, kontur: 2.4, seed: 4, richtung: -1 });
  return ort.fertig({
    mitte: [540, 400], mast: [MX, DY], kiste: [690, 400 + 150], fass: [300, 400], faesser: [375, 400], ankertau: [KB, 430], anker: [1680, 440], planke: [880, 400], reling: [600, DY + 164],
    bug: [1500, 400], tuer: [TX, 400], winde: [1180, 400], drache: [2020 + 280, DY + 40 + 260], krone: [MX, 2338],
  }, { fassGroesse: [170, 236] });
}

// ==================================================================== BUG von schräg unten (Startbild)
function bug(ort, b, Z, abend, X0, X1) {
  const BO = 600, rz = zufall(23);
  const s0 = ort.schicht(0, 0.1), kh = s0.knoten(); s0.haengeAn(kh);
  const m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 300, X1 + 300, 300, 3300, Z.himmel);
  const so = Z.sonne; m0.flach(ellipse(so[0] + 380, 1500, so[2] * 2.1, so[2] * 2.1, 0, 40), 0xffffff, { alpha: 0.16 }); m0.flach(ellipse(so[0] + 380, 1500, so[2] * 1.2, so[2] * 1.2, 0, 40), so[3]);
  wolkenZug(ort, s0, [{ x: -700, y: 1900, b: 520, h: 140, v: 16, seed: 2 }, { x: 300, y: 1500, b: 560, h: 140, v: 20, seed: 5 }, { x: 1200, y: 2300, b: 460, h: 110, v: 13, seed: 7 }, { x: 1700, y: 1700, b: 400, h: 90, v: 24, seed: 4 }, { x: -200, y: 2500, b: 380, h: 80, v: 18, seed: 9 }], { farbe: Z.wolke, schattenFarbe: Z.ws, kontur: 2.5 });
  voegel(ort, s0, { n: 7, y0: 1100, y1: 2300, groesse: 34, v: 85, kontur: 2.2, seed: 9 });
  ort.jeBild((t) => { const a = Math.sin(t * 0.9) * 0.012; kh.rotation.z = a; kh.position.set(540 - (540 * Math.cos(a) - 900 * Math.sin(a)), 900 - (540 * Math.sin(a) + 900 * Math.cos(a)) + Math.sin(t * 0.9 + 1.2) * 14, 0); });
  s0.haengeAn(null);
  // Rumpf: große Fläche von unten links ansteigend zum Bug, Planken mit Zierleiste; Deckkante T(x) = Fläche, auf der der Junge steht (y = 600 bei x ≤ 700)
  const s = ort.schicht(30, 1), m = s.maler({ kontur: 5 });
  const T = (x) => BO + (x > 700 ? ((x - 700) / 700) ** 1.7 * 220 : 0);
  const kante = []; for (let x = -700; x <= 1500; x += 100) kante.push([x, T(x)]);
  const pts = [[-700, -400], [1500, -400]]; for (let i = kante.length - 1; i >= 0; i--) pts.push([kante[i][0], kante[i][1] - 70]);
  m.teil(pts, HOLZ_B(), { kontur: 5.5, schatten: 16, schraffur: 50 });
  for (let i = 0; i < 12; i++) { const y0 = -300 + i * 70; m.linie([[-700, y0 + i * 3], [300, y0 + 20 + i * 8], [1400, y0 + 60 + i * 18]], 3.4, 0x4a2c1a); }
  for (let i = 0; i < 30; i++) { const x = -600 + rz() * 2000, y = -300 + rz() * 700; m.linie([[x, y], [x + 4, y + 40]], 2.4, 0x5a3a24); }
  m.linie(kante.map(([x, y]) => [x, y - 96]), 22, F.rot);                                                                       // rotes Band unter der Planke
  m.linie(kante.map(([x, y]) => [x, y - 120]), 6, F.gold);
  for (const [cx, cy] of [[-300, 280], [100, 320], [520, 360]]) { m.rechteck(cx - 38, cy - 30, 76, 60, 0x4a2c1a, { kontur: 4 }); m.kreis(cx, cy, 12, 0x15121a, { kontur: 0, n: 10 }); }   // Kanonenluken
  // Bugplanke (Deckkante) als dicke Leiste mit Stirnseite; der Junge steht oben darauf
  const bp = s.maler({ kontur: 5 });
  bp.teil([...kante, ...kante.slice().reverse().map(([x, y]) => [x, y - 70])], 0xb07a4c, { kontur: 5, schatten: 8, schraffur: false });
  bp.linie(kante.map(([x, y]) => [x, y - 34]), 3.2, 0x6a4328);
  for (let i = 0; i < 9; i++) { const x = -600 + i * 220; bp.linie([[x, T(x) - 70], [x, T(x)]], 2.4, 0x6a4328); }
  // Drachenkopf riesig am Bugende
  const dk = s.maler({ kontur: 5 }); drachenKopf(dk, 1160, T(1160) + 40, 2.4);
  // Segel und Mast hoch über ihm, Flagge oben
  const ms = ort.schicht(22, 1), mm = ms.maler({ kontur: 4 });
  mm.teil([[300, BO - 20], [380, BO - 20], [372, 3200], [308, 3200]], 0xc08a58, { kontur: 4.5, schatten: 9, schraffur: false });
  const SB = 700, y1 = 2700, y0 = 1420;
  mm.wiege((x, y) => { const v = Math.max(0, (y1 - y) / (y1 - y0)), u = (x - 340) / SB; return [24 * v * (1 - u * u * 0.5), 10 * v * v, u * 1.2, 1.3]; });
  const sp = []; for (let i = 0; i <= 12; i++) sp.push([340 - SB + (2 * SB * i) / 12, y1]); for (let i = 12; i >= 0; i--) sp.push([340 - SB + (2 * SB * i) / 12, y0 - 60 * Math.sin(Math.PI * i / 12)]);
  mm.teil(sp, F.segel, { schatten: 18, schraffur: 60, schattenFarbe: F.segelS });
  for (const u of [-0.7, -0.34, 0.02, 0.38, 0.72]) mm.linie([[340 + u * SB, y1 - 10], [340 + u * SB + 10, y0 + 10]], 3, 0xd8ceb0);
  mm.wiege(null);
  mm.rechteck(340 - SB - 40, y1 - 12, 2 * SB + 80, 34, 0x7a5638, { kontur: 4 });
  flagge(mm, 346, 3300, 260, 150);
  // Wanten und Taue (konvergieren von unten nach oben)
  const mt = ms.maler({ kontur: 0 }); mt.wiege((x, y) => [6, 0, y * 0.004, 1.4]);
  for (const x of [-100, 0, 100, 640, 740, 840]) mt.linie([[x, BO + 20], [x < 340 ? 320 : 360, 2200]], 5, 0x3a2e28);
  for (let k = 1; k < 9; k++) { const y = BO + 100 + k * 120; mt.linie([[-100 + k * 15, y], [840 - k * 15, y]], 3, 0x4a3a30); }
  // vorn Taue und Poller auf der Planke, Fässer, ein Tau, das ins Bild hängt (Vordergrund)
  const sv = ort.schicht(84, 1.1), mv = sv.maler({ kontur: 5 });
  seil(mv, [-300, 140], [700, 60], { durchhang: 40, w: 12 });
  const pk = ort.schicht(32, 1), mp = pk.maler({ kontur: 4 });
  poller(mp, 120, BO + 4, 90); poller(mp, 900, BO + 100, 90);
  mp.teil(ellipse(760, BO + 36, 70, 20, 0, 20), 0xc8ae7a, { kontur: 3.5 }); mp.teil(ellipse(760, BO + 52, 64, 18, 0, 20), 0xd8c090, { kontur: 3.5 });
  // Gischt vom Wasser unten
  const gi = [];
  for (let i = 0; i < 10; i++) { const mg = s.maler({ kontur: 2.5 }); mg.kreis(0, 0, 12, 0xf4fafa, { n: 10 }); gi.push({ mesh: mg.mesh, ph: i / 10, g: 0.6 + rz() * 0.8, dx: rz() }); }
  ort.jeBild((t) => { for (const q of gi) { const u = (t * 0.5 + q.ph) % 1; q.mesh.position.set(-500 + q.dx * 1700 + u * 80, -120 + Math.sin(Math.PI * u) * (230 + q.g * 100), 0); const g = q.g * Math.sin(Math.PI * u) + 0.001; q.mesh.scale.set(g, g, 1); } });
  return ort.fertig({ bugplanke: [540, BO], mitte: [540, BO], drache: [1160 + 2.4 * 150, BO + 160 + 2.4 * 230], segel: [340, 2000], flagge: [440, 3250], planke: [540, BO], horizont: [540, 600] }, { bodenSchraeg: 0.095 });
}
function HOLZ_B() { return 0x8a5a3a; }
