// sunny_deck.js – Thousand Sunny (G09 außen, L01, N05, O03, P01–P04): Rasen-Grün, helles Holz, Löwen-Gelb, Segel-Weiß, Abend-Orange. Neu nach schiff_deck.js. boden = 400.
// opt.ansicht: 'deck' (Standard: Seitenansicht Deck, Rasen, Mast mit Sockel, Segel mit Strohhut-Totenkopf, Crew, Reling, Meer dahinter)
//              'loewe' (von hinten über den Löwenkopf: Mähne, Ohren, Bug, Wasser, Horizont; Deckkante unten im Bild; „Hut nah“ = Kamera nah auf sitz)
//              'steuer' (Steuerrad groß mit Speichen, die sich langsam drehen, Deck, Reling, Meer)
// opt.zeit: 'tag' (Standard) | 'nacht' (Mond, Sterne, Laternen) | 'abend' (früher Abend, Orange)       opt.sonne = [t0, t1]: Sonnenuntergang läuft von t0 bis t1 (Sonne sinkt, Himmel wird tiefer orange)
// opt.zeichen: 'klein' (Standard, P01/P02: klein im Sockel des Masts) | 'gross' (P03: gut lesbar, größer)
// Anker (Weltpunkte): mitte [540,400], deck [540,400], mast [MX,400], sockel [MX,470] (Zeichen im Mast-Sockel), steuer [1250,400], rad [1250,780], reling [200,420],
//   rasen [760,400], loewe/sitz [540,980] (Ansicht loewe: oben auf dem Löwenkopf), kopf [540,860], deckkante [540,300], hutAblage [540,1010] (Ort für den Strohhut nah), bug [540,560].
// Bewegung je Ansicht ≥ 4: das ganze Schiff schaukelt (Himmel, Meer, Horizont neigen und heben sich), Wellen wogen, Bugwelle/Gischt, Möwen, Wolken, Segel bläht sich, Flagge flattert,
//   Crew gehen/winken (deck), Mähne zuckt im Wind (loewe), Rad dreht (steuer), Laternen pendeln, Sonne sinkt (opt.sonne).
import { Ort, himmel, wolkenZug, voegel, wellen, baum, fass, kiste, fahne, berge, huegel, wind, dunkler, heller, mische, R, zufall, klumpen, blattForm } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { zeichen } from '../motor/markenzeichen2d.js';
import { blendMat, schleier, bildSchleier, flocken, leute, mod, k01, sm } from './o4_bau.js';

const HOLZ = 0xe6c58e, HD = 0xb48a56, WEISS = 0xf8f2e2, GELB = 0xf4c640, GELBD = 0xd09a28, RASEN = 0x6ab04a, RASEND = 0x4c8e38;

const PAL = {
  tag: { himmel: [0xe4f2f4, 0xc8e6f2, 0xaedaf0, 0x96caea, 0x80bae2], meer: [0x6fb8de, 0x5aa6d4, 0x4a94c8], sonne: 0xfffbe6 },
  abend: { himmel: [0xfce4b8, 0xf8c8a0, 0xf0a888, 0xd08aa0, 0x9a78b0], meer: [0xd89a88, 0xb87c8c, 0x8a6a98], sonne: 0xffe0a8 },
  nacht: { himmel: [0x3a3c70, 0x2c2e5c, 0x20244a, 0x181c3c, 0x10142e], meer: [0x26407a, 0x1e3468, 0x182a58], sonne: 0xeef0fa },
};

export function baue(b, opt = {}) {
  const ansicht = opt.ansicht ?? 'deck', zeit = opt.zeit ?? 'tag', P = PAL[zeit] ?? PAL.tag, nacht = zeit === 'nacht';
  const ort = new Ort(b, { breite: 3200, hoehe: 3000, boden: 400 }), rz = zufall(40);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 400;
  const HY = ansicht === 'loewe' ? 760 : 900;                                                                                    // Horizont
  const DY = ansicht === 'loewe' ? 300 : 470;
  const sonneT = Array.isArray(opt.sonne) ? opt.sonne : null, su = (t) => (sonneT ? sm(sonneT[0], sonneT[1], t) : 0);
  // ---- Himmel und Meer: schaukeln als Ganzes ----
  const sh = ort.schicht(0, 0.1), kh = sh.knoten(); sh.haengeAn(kh);
  const m0 = sh.maler({ kontur: 0 });
  himmel(m0, X0 - 400, X1 + 400, HY - 300, 3000, P.himmel);
  const sonneK = sh.knoten(kh), ms = sh.maler({ kontur: 0, eltern: sonneK });
  ms.flach(ellipse(0, 0, 260, 260, 0, 40), P.sonne, { alpha: 0.18 }); ms.flach(ellipse(0, 0, 160, 160, 0, 40), P.sonne, { alpha: 0.24 }); ms.flach(ellipse(0, 0, 100, 100, 0, 40), P.sonne);
  const sx = zeit === 'nacht' ? 1700 : 1150;
  ort.jeBild((t) => { const u = su(t), y0 = zeit === 'abend' ? HY + 420 : zeit === 'nacht' ? 1900 : 1900; sonneK.position.set(sx, y0 + (HY + 40 - y0) * (zeit === 'abend' ? u : 0) + (zeit === 'abend' || zeit === 'tag' ? 0 : 0) , 0); const g = 1 + 0.25 * u; sonneK.scale.set(g, g, 1); });
  if (nacht) { const r = zufall(5); for (let i = 0; i < 90; i++) ms.flach(ellipse(X0 + r() * (X1 - X0) - sx, 1200 + r() * 1700 - 1900, 4 + r() * 4, 4 + r() * 4, 0, 6), 0xffffff, { alpha: 0.9 }); }
  wolkenZug(ort, sh, [{ x: -500, y: 1900, b: 640, h: 125, v: 17, seed: 2 }, { x: 600, y: 1500, b: 700, h: 130, v: 22, seed: 5 }, { x: 1500, y: 2100, b: 560, h: 105, v: 14, seed: 7 }, { x: 100, y: 1250, b: 460, h: 78, v: 26, seed: 9 }, { x: 1300, y: 1180, b: 420, h: 80, v: 20, seed: 11 }, { x: 2000, y: 1700, b: 600, h: 110, v: 16, seed: 13 }], { farbe: nacht ? 0x4a4c80 : zeit === 'abend' ? 0xf8c0a8 : 0xffffff, schattenFarbe: nacht ? 0x2c2e5c : zeit === 'abend' ? 0xc88898 : 0xc4d8ea, kontur: 2.5 });
  voegel(ort, sh, { n: nacht ? 0 : 6, y0: 1100, y1: 1800, groesse: 30, v: 75, kontur: 2, seed: 9 });
  const ss = ort.schicht(8, 0.25), ks = ss.knoten(); ss.haengeAn(ks);
  const m1 = ss.maler({ kontur: 2.5 });
  m1.rechteck(X0 - 400, -600, X1 - X0 + 800, HY + 600, P.meer[0], { kontur: 2.5 });
  berge(m1, 1300, 1900, HY, 110, nacht ? 0x2a4470 : 0x86b0a8, { seed: 5, n: 2, tief: 2, kontur: 2 });
  m1.wiege((x) => [16, 0, x * 0.03, 1.8]);
  for (let i = 0; i < 70; i++) { const y = HY - 14 - rz() * rz() * (HY - 100), x = X0 + rz() * (X1 - X0), w = 18 + rz() * 90; m1.linie([[x, y], [x + w, y]], 2.5, i % 3 ? (zeit === 'abend' ? 0xfff0d0 : 0xffffff) : P.meer[1], { alpha: nacht ? 0.5 : 1 }); }
  m1.wiege(null);
  wellen(ss.maler({ kontur: 3 }), X0 - 400, X1 + 400, HY - 120, P.meer[1], { amp: 16, len: 220, yU: -300, freq: 1.4, seed: 2 });
  wellen(ss.maler({ kontur: 3.5 }), X0 - 400, X1 + 400, HY - 260, P.meer[2], { amp: 24, len: 320, yU: -600, versatz: 120, freq: 1.15, phase: 2, seed: 3 });
  // Sonnenspur auf dem Wasser (Abend/Tag)
  if (!nacht) { const bm = blendMat(ort, (t) => (zeit === 'abend' ? 0.5 + 0.4 * su(t) : 0.2)), mp = ss.maler({ kontur: 0, ohneTon: true }); bm.maler(mp); mp.wiege((x, y) => [12, 0, y * 0.03, 2]); for (let i = 0; i < 14; i++) { const w = 220 - i * 10; mp.linie([[sx - w / 2, HY - 20 - i * 34], [sx + w / 2, HY - 20 - i * 34]], 7, zeit === 'abend' ? 0xffd890 : 0xffffff, { alpha: 0.75 }); } }
  ort.jeBild((t) => {
    const a = Math.sin(t * 0.9) * 0.014, y = Math.sin(t * 0.9 + 1.2) * 16;
    for (const k of [kh, ks]) { k.rotation.z = a; k.position.set(540 - (540 * Math.cos(a) - HY * Math.sin(a)), HY - (540 * Math.sin(a) + HY * Math.cos(a)) + y, 0); }
  });
  // Abend-/Nachtton über allem hinter den Figuren
  if (zeit === 'abend') bildSchleier(ort, 0xff8a40, (t) => 0.06 + 0.2 * su(t), { alpha: 1, ebene: 87 });
  if (nacht) bildSchleier(ort, 0x10163a, () => 0.28, { alpha: 1, ebene: 87 });

  const MX = 1000, TXs = zeichenSize(opt);
  const info = ansicht === 'loewe' ? loewe(ort, b, { X0, X1, BO, HY, DY, nacht, zeit, rz, su }) : ansicht === 'steuer' ? steuer(ort, b, { X0, X1, BO, DY, HY, nacht, zeit, rz, MX }) : deck(ort, b, { X0, X1, BO, DY, HY, nacht, zeit, rz, MX, TXs, su });
  return ort.fertig({
    mitte: [540, BO], deck: [540, BO], links: [200, BO], rechts: [900, BO], mast: [MX, BO], sockel: [MX, BO + 70], steuer: [1250, BO], rad: [1250, 780], reling: [200, BO + 20],
    rasen: [760, BO], loewe: [540, 980], sitz: [540, 980], kopf: [540, 860], deckkante: [540, 300], hutAblage: [540, 1010], bug: [540, 560], ...info,
  });
}
const zeichenSize = (opt) => (opt.zeichen === 'gross' ? 190 : 70);

// ============================================================ DECK (Seitenansicht) ============================================================
function deck(ort, b, c) {
  const { X0, X1, BO, DY, HY, nacht, zeit, rz, MX, TXs, su } = c;
  const s = ort.schicht(30, 1), m = s.maler({ kontur: 4 });
  // Reling hinten (Baluster, Handlauf, gelbe Zierleiste, Löwen-Gelb)
  const hl = []; for (let x = X0; x <= X1; x += 40) hl.push([x, DY + 190]);
  for (let x = X0 + 20; x <= X1; x += 90) m.teil([[x - 11, DY], [x + 11, DY], [x + 8, DY + 50], [x + 15, DY + 100], [x + 8, DY + 150], [x + 11, DY + 190], [x - 11, DY + 190], [x - 8, DY + 150], [x - 15, DY + 100], [x - 8, DY + 50]], WEISS, { kontur: 3.5, glatt: 1, schatten: 4, schraffur: false });
  m.linie(hl, 40, 0x15121a); m.linie(hl, 31, GELB); m.linie(hl.map(([x, y]) => [x, y + 8]), 6, GELBD);
  m.rechteck(X0, DY, X1 - X0, 26, GELBD, { kontur: 3.5 });
  // Deck: Planken in Perspektive, Rasen-Fläche
  m.rechteck(X0, ort.y0 - 100, X1 - X0, DY - ort.y0 + 100, HOLZ, { kontur: 0 });
  m.linie([[X0, DY], [X1, DY]], 5, 0x15121a);
  for (let i = 1; i < 14; i++) { const y = DY - i * i * 3.2 - i * 26; m.linie([[X0, y], [X1, y]], 2 + i * 0.3, HD); for (let k = 0; k < 7; k++) { const x = X0 + ((k * 397 + i * 211) % (X1 - X0)); m.linie([[x, y], [x, y + (i * 2 + 1) * 3.2 + 26]], 2 + i * 0.2, HD); } }
  m.flach(R(X0, DY - 40, X1, DY - 3), 0xc8a26a, { art: 2 });
  const RX = 760;                                                                                                                  // Rasen: Beet mit Rand
  m.teil([[RX - 640, BO - 10], [RX + 640, BO - 10], [RX + 560, DY - 24], [RX - 560, DY - 24]], RASEN, { kontur: 4, schatten: 12, schraffur: false });
  m.rechteck(RX - 660, BO - 22, 1320, 16, HD, { kontur: 3.5 });
  for (let i = 0; i < 70; i++) { const x = RX - 600 + rz() * 1200, y = BO + rz() * (DY - BO - 40); m.linie([[x, y], [x + 4, y + 16 + rz() * 12]], 2.6, i % 2 ? RASEND : 0x8ac86a); }
  for (let i = 0; i < 14; i++) m.kreis(RX - 560 + rz() * 1120, BO + 20 + rz() * (DY - BO - 70), 5, [0xffffff, 0xffe060, 0xff9ac0][i % 3], { kontur: 0, n: 6 });
  // Mast mit Sockel (Markenzeichen eingeschnitzt), Rah, Segel mit Strohhut-Totenkopf
  const RY = 2000;
  m.teil([[MX - 40, DY - 36], [MX + 40, DY - 36], [MX + 26, 2360], [MX - 26, 2360]], 0xc89a62, { kontur: 4.5, schatten: 10, gleich: true });
  m.teil([[MX - 100, DY - 56], [MX + 100, DY - 56], [MX + 70, DY + 190], [MX - 70, DY + 190]], 0xd8b078, { kontur: 4.5, schatten: 10, schraffur: false });                // Sockel
  m.rechteck(MX - 110, DY - 70, 220, 30, HD, { kontur: 4.5 }); m.rechteck(MX - 84, DY + 186, 168, 22, HD, { kontur: 4 });
  for (const y of [DY + 280, 900, 1300, RY - 40]) m.rechteck(MX - 44, y, 88, 22, 0x5a5e68, { kontur: 3 });
  s.gruppe.add(zeichen(b, { art: 'geschnitzt', x: MX, y: DY + 70, breite: TXs, ordnung: 5000, farbe: 0x5a3a1e, licht: zeit === 'abend' ? 0xffd890 : 0xf0d2a0, dreh: 0 }));
  const SB = 460, SU = 1380, EX = MX, EY = 1700;
  const msg = s.maler({ kontur: 4 }), sw = (x, y) => { const v = Math.max(0, (RY - y) / (RY - SU)), u = (x - MX) / SB; return [24 * v * (1 - u * u * 0.5), 12 * v * v, u * 1.2, 1.3]; };
  msg.wiege(sw);
  const sp = []; for (let i = 0; i <= 12; i++) sp.push([MX - SB + (2 * SB * i) / 12, RY]);
  for (let i = 0; i <= 6; i++) sp.push([MX + SB + 20 * Math.sin((Math.PI * i) / 6), RY - ((RY - SU) * i) / 6]);
  for (let i = 12; i >= 0; i--) sp.push([MX - SB + (2 * SB * i) / 12, SU - 56 * Math.sin((Math.PI * i) / 12)]);
  for (let i = 6; i >= 0; i--) sp.push([MX - SB - 20 * Math.sin((Math.PI * i) / 6), RY - ((RY - SU) * i) / 6]);
  msg.teil(sp, zeit === 'abend' ? 0xfbe6cc : WEISS, { schatten: 12, schraffur: 44, schattenFarbe: zeit === 'abend' ? 0xe0b090 : 0xcfc4a4 });
  for (const u of [-0.62, -0.2, 0.24, 0.66]) { const pl = []; for (let i = 0; i <= 8; i++) pl.push([MX + u * SB + 10 * Math.sin(i * 0.8), RY - 10 - ((RY - SU - 60) * i) / 8]); msg.linie(pl, 3, 0xd8ceb0); }
  for (const sg of [-1, 1]) { const a = [EX - 150, EY - 30 + sg * 100], cc = [EX + 150, EY - 30 - sg * 100]; msg.linie([a, cc], 36, 0x15121a); msg.linie([a, cc], 26, 0xfdfaf2); for (const p of [a, cc]) for (const d of [-14, 14]) msg.kreis(p[0] + (p === a ? -8 : 8), p[1] + d, 17, 0xfdfaf2, { kontur: 4.5, n: 14 }); }
  msg.teil(ellipse(EX, EY, 104, 96, 0, 36), 0xfdfaf2, { kontur: 5 });
  msg.teil([[EX - 58, EY - 70], [EX + 58, EY - 70], [EX + 48, EY - 136], [EX - 48, EY - 136]], 0xfdfaf2, { kontur: 5, glatt: 1 });
  msg.flach(R(EX - 54, EY - 84, EX + 54, EY - 60), 0xfdfaf2);
  for (const dx of [-42, 42]) msg.flach(ellipse(EX + dx, EY - 6, 27, 31, 0, 20), 0x15121a);
  msg.flach([[EX, EY - 34], [EX - 11, EY - 56], [EX + 11, EY - 56]], 0x15121a);
  msg.linie([[EX - 44, EY - 98], [EX + 44, EY - 98]], 5, 0x15121a); for (const dx of [-22, 0, 22]) msg.linie([[EX + dx, EY - 80], [EX + dx, EY - 118]], 4.5, 0x15121a);
  msg.teil(ellipse(EX, EY + 62, 164, 30, 0, 36), 0xf2cf62, { kontur: 5 });
  msg.teil(ellipse(EX, EY + 74, 98, 62, 0, 30).filter(([, y]) => y >= EY + 66), 0xf2cf62, { kontur: 5 });
  msg.flach(R(EX - 96, EY + 62, EX + 96, EY + 76), 0xf2cf62); msg.rechteck(EX - 95, EY + 66, 190, 24, 0xc8453c, { kontur: 3.5 });
  msg.wiege(null);
  const mk = s.maler({ kontur: 4 });
  mk.rechteck(MX - SB - 40, RY - 10, 2 * SB + 80, 30, 0xb48a56, { schatten: 4, gleich: true });
  mk.linie([[MX, 2360], [MX, 2470]], 7, 0x3a2e28);
  const wf = fahne(mk, MX + 4, 2470, 140, 80, 0x2a2a32, { kontur: 3.5, amp: 12, freq: 3.4 });
  mk.wiege(wf); mk.flach(ellipse(MX + 66, 2434, 16, 15, 0, 12), 0xfdfaf2); mk.linien([[[MX + 44, 2416], [MX + 88, 2452]], [[MX + 88, 2416], [MX + 44, 2452]]], 5, 0xfdfaf2); mk.wiege(null);
  // Kiste/Fässer, Liegestuhl, Laterne
  fass(mk, 300, BO + 30, 150, 220, {}); fass(mk, 420, BO + 18, 140, 200, { holz: 0x8a6444 });
  mk.teil([[1500, BO + 30], [1700, BO + 30], [1690, BO + 100], [1510, BO + 100]], 0x4a8aba, { kontur: 3.5 }); mk.linie([[1520, BO + 100], [1480, BO + 20]], 8, HD); mk.linie([[1680, BO + 100], [1720, BO + 20]], 8, HD);
  const kl = s.knoten(); kl.position.set(1850, DY + 540, 0); mk.linie([[1800, DY + 540], [1856, DY + 540]], 6, 0x3a2e28);
  const ml = s.maler({ kontur: 3, eltern: kl }); ml.linie([[0, 0], [0, -30]], 3, 0x3a2e28); ml.rechteck(-18, -42, 36, 12, 0x3a3432, {}); ml.teil([[-15, -42], [15, -42], [19, -92], [-19, -92]], 0xffe9a6, {}); ml.rechteck(-20, -102, 40, 10, 0x3a3432, {});
  { const gl = s.maler({ kontur: 0, eltern: kl, ohneTon: true }), bm = blendMat(ort, () => (nacht ? 0.9 : zeit === 'abend' ? 0.5 : 0.12)); bm.maler(gl); gl.flach(ellipse(0, -66, 160, 160, 0, 26), 0xffd070, { alpha: 0.2 }); }
  // Crew im Hintergrund (kleine Figuren, haben je ein Ziel)
  const sC = ort.schicht(40, 1);
  leute(ort, sC, 1500, 2100, BO + 80, 380, { kopf: 'mensch', hemd: 0x2c3a5a, hose: 0x3a3a48, haar: 0x6a3a2a, tempo: 0.25, phase: 0.5 });
  leute(ort, sC, 1700, 1700, BO + 60, 380, { kopf: 'mensch', hemd: 0x6a2a3a, hose: 0x2a2a38, haar: 0xe8c060, steht: true, phase: 1.5 });
  leute(ort, sC, 100, 500, BO + 70, 360, { kopf: 'mensch', hemd: 0x3a5a4a, hose: 0x4a3a2a, hut: 0xd8c080, tempo: 0.3, phase: 3.2, tragen: 'korb' });
  // Gischt, Möwen am Mast
  const gi = []; for (let i = 0; i < 6; i++) { const mg = s.maler({ kontur: 2.5 }); mg.kreis(0, 0, 12, 0xf4fafa, { n: 10 }); gi.push({ mesh: mg.mesh, ph: i / 6, g: 0.6 + rz() * 0.8, dx: rz() }); }
  ort.jeBild((t) => { kl.rotation.z = Math.sin(t * 0.9 + 0.6) * 0.2; for (const q of gi) { const u = (t * 0.55 + q.ph) % 1; q.mesh.position.set(X1 - 120 + q.dx * 60 + u * 90, DY + 140 + Math.sin(Math.PI * u) * (140 + q.g * 80), 0); const g = q.g * Math.sin(Math.PI * u) + 0.001; q.mesh.scale.set(g, g, 1); } });
  if (su) { /* Sonnenuntergang: Licht am Mast */ }
  return { mast: [MX, BO], sockel: [MX, DY + 70], rasen: [RX, BO], reling: [200, DY + 190] };
}

// ============================================================ LÖWENKOPF (von hinten) ============================================================
function loewe(ort, b, c) {
  const { X0, X1, BO, HY, nacht, zeit, rz } = c;
  const CX = 540, CY = 520, R0 = 470;
  // Bugform: Deck verjüngt sich nach vorn zum Löwenkopf; Wasser links/rechts, Bugwelle
  const sB = ort.schicht(30, 1), mB = sB.maler({ kontur: 4.5 });
  const rand = (u) => 320 + u * 1500;                                                                                                // Halbbreite bei u (0 = Kopf, 1 = Deckkante unten)
  const L = [], Rr = []; for (let i = 0; i <= 16; i++) { const u = i / 16, y = CY + 160 - u * (CY + 160 + 120); L.push([CX - rand(u * u), y]); Rr.push([CX + rand(u * u), y]); }
  mB.teil([...L, ...Rr.slice().reverse()], HOLZ, { kontur: 4.5, glatt: 0, schatten: 10, schraffur: false });
  for (let i = 1; i < 18; i++) { const u = i / 18, y = CY + 160 - u * (CY + 280); mB.linie([[CX - rand(u * u) + 10, y], [CX + rand(u * u) - 10, y]], 2 + u * 3, HD); }
  for (let i = -6; i <= 6; i++) mB.linie([[CX + i * 40, CY + 140], [CX + i * 230, -120]], 2.4, HD);
  // Rasen-Fleck
  mB.teil([[CX - 700, -80], [CX + 700, -80], [CX + 380, 230], [CX - 380, 230]], RASEN, { kontur: 4.5, schatten: 10, schraffur: false });
  for (let i = 0; i < 40; i++) { const x = CX - 520 + rz() * 1040, y = -40 + rz() * 240; mB.linie([[x, y], [x + 3, y + 14 + rz() * 10]], 2.6, i % 2 ? RASEND : 0x8ac86a); }
  // gelbe Reling links/rechts (steigt nach vorn)
  for (const sg of [-1, 1]) { const pl = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pl.push([CX + sg * (rand(u * u) - 6), CY + 160 - u * (CY + 280) + 60]); } mB.linie(pl, 40, 0x15121a); mB.linie(pl, 30, GELB); mB.linie(pl.map(([x, y]) => [x, y + 8]), 6, GELBD); }
  // Deckkante unten im Bild (Rasen-Rand/Planken vorn, Ruffy steht hier)
  mB.rechteck(X0, -600, X1 - X0, 660, HOLZ, { kontur: 0 }); mB.linie([[X0, 60], [X1, 60]], 6, 0x15121a);
  mB.teil([[CX - 800, 60], [CX + 800, 60], [CX + 500, 300], [CX - 500, 300]], RASEN, { kontur: 4.5, schatten: 10, schraffur: false });
  mB.rechteck(CX - 840, 40, 1680, 24, HD, { kontur: 4 });
  // Löwenkopf (von hinten): Mähne aus Zacken, Ohren, Hinterkopf
  const sL = ort.schicht(36, 1), kL = sL.knoten(), mL = sL.maler({ kontur: 5, eltern: kL });
  kL.position.set(CX, CY, 0);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283 + 0.17, a2 = a + 0.17, r1 = R0 + 90, r0 = R0 - 30; mL.teil([[Math.cos(a - 0.16) * r0, Math.sin(a - 0.16) * r0], [Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(a + 0.16) * r0, Math.sin(a + 0.16) * r0]], i % 2 ? 0xf0a830 : 0xe08a28, { kontur: 5, glatt: 1 }); void a2; }
  mL.teil(ellipse(0, 0, R0, R0, 0, 44), GELB, { kontur: 5, schatten: 26, schraffur: false });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; mL.linie([[Math.cos(a) * 120, Math.sin(a) * 120], [Math.cos(a + 0.25) * 280, Math.sin(a + 0.25) * 280], [Math.cos(a + 0.1) * (R0 - 40), Math.sin(a + 0.1) * (R0 - 40)]], 7, i % 2 ? GELBD : 0xfad868); }
  for (const sg of [-1, 1]) { mL.teil([[sg * 200, 260], [sg * 330, 420], [sg * 400, 300], [sg * 330, 180]], 0xf0a830, { kontur: 5, glatt: 1 }); mL.teil([[sg * 250, 270], [sg * 330, 370], [sg * 360, 300]], 0xe86a58, { kontur: 3.5 }); }    // Ohren
  mL.teil(ellipse(0, 150, 230, 180, 0, 32), 0xfad868, { kontur: 5, schatten: 12, schraffur: false });                                    // Hinterkopf-Fläche (Sitzfläche oben)
  mL.rechteck(-140, 296, 280, 20, 0xe0b848, { kontur: 0 });
  // Mähne wiegt im Wind (kleine Quasten)
  const quasten = [];
  for (let i = 0; i < 12; i++) { const a = 0.5 + (i / 11) * 2.14, k = sL.knoten(kL), m = sL.maler({ kontur: 4, eltern: k }); k.position.set(Math.cos(a) * (R0 + 30), Math.sin(a) * (R0 + 30), 0); k.rotation.z = a - 1.57; m.teil([[-40, 0], [40, 0], [26, 110], [0, 170], [-26, 110]], i % 2 ? 0xf0a830 : 0xe08a28, { kontur: 4, glatt: 1 }); quasten.push([k, a, i]); }
  ort.jeBild((t) => { for (const [k, a, i] of quasten) k.rotation.z = a - 1.57 + Math.sin(t * 2.2 + i * 0.8) * 0.12; kL.position.y = CY + Math.sin(t * 0.9 + 1.2) * 6; });
  // Bugwelle und Gischt links/rechts, Meer unten
  const sG = ort.schicht(34, 1), mG = sG.maler({ kontur: 3.5 });
  for (const sg of [-1, 1]) for (let i = 0; i < 7; i++) { const u = i / 6, x = CX + sg * (rand(u * u) + 110 + u * 160), y = CY + 80 - u * (CY + 140); mG.teil(ellipse(x, y, 90 + u * 60, 30 + u * 14, 0, 16), 0xeaf6fa, { kontur: 3, schatten: 3, schraffur: false }); }
  const gi = []; for (let i = 0; i < 12; i++) { const mg = sG.maler({ kontur: 2.5 }); mg.kreis(0, 0, 12, 0xf4fafa, { n: 10 }); gi.push({ mesh: mg.mesh, ph: i / 12, g: 0.6 + rz() * 0.8, sg: i % 2 ? 1 : -1, dx: rz() }); }
  ort.jeBild((t) => { for (const q of gi) { const u = (t * 0.55 + q.ph) % 1; q.mesh.position.set(CX + q.sg * (560 + q.dx * 520 - u * 120), 120 + Math.sin(Math.PI * u) * (110 + q.g * 70) + q.dx * 180, 0); const g = q.g * Math.sin(Math.PI * u) + 0.001; q.mesh.scale.set(g, g, 1); } });
  // Sitzfläche Hut-Ablage markieren? (nur Anker) · Laterne am Heck unten links
  flocken(ort, ort.schicht(60, 1), { n: 18, bereich: [X0, 100, X1, 1400], v: 40, fall: -20, groesse: 6, farbe: 0xffffff, seed: 71, schwank: 40, k: () => 0.6 });
  return { loewe: [CX, CY + R0 * 0.55 + 256], sitz: [CX, CY + 300], kopf: [CX, CY + 340], hutAblage: [CX + 90, CY + 330], deckkante: [CX, 60], bug: [CX, CY] };
}

// ============================================================ STEUERRAD ============================================================
function steuer(ort, b, c) {
  const { X0, X1, BO, DY, HY, nacht, zeit, rz } = c;
  const s = ort.schicht(30, 1), m = s.maler({ kontur: 4 });
  const hl = []; for (let x = X0; x <= X1; x += 40) hl.push([x, DY + 190]);
  for (let x = X0 + 20; x <= X1; x += 90) m.teil([[x - 11, DY], [x + 11, DY], [x + 8, DY + 50], [x + 15, DY + 100], [x + 8, DY + 150], [x + 11, DY + 190], [x - 11, DY + 190], [x - 8, DY + 150], [x - 15, DY + 100], [x - 8, DY + 50]], WEISS, { kontur: 3.5, glatt: 1, schatten: 4, schraffur: false });
  m.linie(hl, 40, 0x15121a); m.linie(hl, 31, GELB); m.rechteck(X0, DY, X1 - X0, 26, GELBD, { kontur: 3.5 });
  m.rechteck(X0, ort.y0 - 100, X1 - X0, DY - ort.y0 + 100, HOLZ, { kontur: 0 }); m.linie([[X0, DY], [X1, DY]], 5, 0x15121a);
  for (let i = 1; i < 14; i++) { const y = DY - i * i * 3.2 - i * 26; m.linie([[X0, y], [X1, y]], 2 + i * 0.3, HD); for (let k = 0; k < 7; k++) { const x = X0 + ((k * 397 + i * 211) % (X1 - X0)); m.linie([[x, y], [x, y + (i * 2 + 1) * 3.2 + 26]], 2 + i * 0.2, HD); } }
  // Steuerstand: Sockel mit Rad, Kompass, Bank
  const RXc = 1250, RYc = 780, RR = 330;
  m.teil([[RXc - 140, DY - 40], [RXc + 140, DY - 40], [RXc + 110, 640], [RXc - 110, 640]], 0xc89a62, { kontur: 4.5, schatten: 10, schraffur: false });
  m.rechteck(RXc - 160, DY - 50, 320, 40, HD, { kontur: 4.5 }); m.rechteck(RXc - 130, 636, 260, 36, HD, { kontur: 4 });
  m.kreis(RXc, 560, 46, 0xc8c8d0, { kontur: 4, n: 20 }); m.kreis(RXc, 560, 34, 0xf4f0e0, { kontur: 3, n: 20 }); m.linie([[RXc, 560], [RXc + 18, 584]], 5, 0xd03a3a);
  const sr = ort.schicht(36, 1), kr = sr.knoten(), mr = sr.maler({ kontur: 4.5, eltern: kr });
  kr.position.set(RXc, RYc, 0);
  mr.kreis(0, 0, RR, 0x15121a, { n: 40, kontur: 0 }); mr.kreis(0, 0, RR - 10, HD, { n: 40, kontur: 0 }); mr.kreis(0, 0, RR - 52, HOLZ, { n: 40, kontur: 0 }); mr.kreis(0, 0, RR - 62, 0x15121a, { n: 40, kontur: 0 }); mr.kreis(0, 0, RR - 70, 0xc4a068, { n: 40, kontur: 0 });
  mr.teil(ellipse(0, 0, RR - 70, RR - 70, 0, 40), 0xc4a068, { kontur: 0 });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; mr.linie([[0, 0], [Math.cos(a) * (RR + 70), Math.sin(a) * (RR + 70)]], 24, 0x15121a); mr.linie([[0, 0], [Math.cos(a) * (RR + 70), Math.sin(a) * (RR + 70)]], 16, GELB); mr.kreis(Math.cos(a) * (RR + 76), Math.sin(a) * (RR + 76), 26, GELBD, { kontur: 4.5, n: 12 }); }
  mr.kreis(0, 0, 70, GELBD, { kontur: 4.5, n: 24 }); mr.kreis(0, 0, 44, 0xfad868, { kontur: 4, n: 20 });
  // kleines Löwengesicht in der Nabe (Zeichnung)
  mr.flach(ellipse(-14, 8, 6, 6, 0, 8), 0x15121a); mr.flach(ellipse(14, 8, 6, 6, 0, 8), 0x15121a); mr.linie([[-12, -14], [0, -8], [12, -14]], 4, 0x15121a);
  ort.jeBild((t) => { kr.rotation.z = Math.sin(t * 0.35) * 0.4 + t * 0.03; });
  // Fässer, Kiste, Laterne, Crew
  const mk = s.maler({ kontur: 4 }); fass(mk, 140, BO + 20, 150, 220, {}); fass(mk, 270, BO + 8, 140, 200, { holz: 0x8a6444 });
  const kl = s.knoten(); kl.position.set(2000, DY + 520, 0); mk.linie([[1946, DY + 520], [2006, DY + 520]], 6, 0x3a2e28);
  const ml = s.maler({ kontur: 3, eltern: kl }); ml.linie([[0, 0], [0, -30]], 3, 0x3a2e28); ml.rechteck(-18, -42, 36, 12, 0x3a3432, {}); ml.teil([[-15, -42], [15, -42], [19, -92], [-19, -92]], 0xffe9a6, {}); ml.rechteck(-20, -102, 40, 10, 0x3a3432, {});
  ort.jeBild((t) => { kl.rotation.z = Math.sin(t * 0.9 + 0.6) * 0.2; });
  const sC = ort.schicht(40, 1);
  leute(ort, sC, 1700, 2300, BO + 80, 380, { kopf: 'mensch', hemd: 0x2c3a5a, hose: 0x3a3a48, haar: 0x6a3a2a, tempo: 0.25, phase: 0.5 });
  leute(ort, sC, -200, 300, BO + 70, 360, { kopf: 'mensch', hemd: 0x3a5a4a, hose: 0x4a3a2a, hut: 0xd8c080, tempo: 0.3, phase: 3.2 });
  return { steuer: [RXc - 380, BO], rad: [RXc, RYc], reling: [200, DY + 190] };
}
