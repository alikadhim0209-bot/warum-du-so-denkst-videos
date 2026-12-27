// baratie.js – schwimmendes Restaurant-Schiff in Fischform (Fischkopf am Bug, Schwanzflosse, Kajüte mit zwei Stockwerken,
// Fahne), daneben eine in zwei Hälften geschnittene Galeone (schräg, sinkend), vorn eine Holzplattform zum Kämpfen.
// Anker: plattform (Mitte der Kampffläche), boot (Platz für ein kleines Boot vorn im Wasser), baratie_tuer, galeone, fischkopf
// Bewegung: alle Wellenbänder wogen, Baratie schaukelt, beide Galeonen-Hälften kippen und sinken langsam auf und ab,
// Gischt spritzt an der Schnittstelle, Trümmer treiben, Fahne und zerrissene Segel flattern, Rauch steigt aus dem Schornstein,
// Wolken ziehen, Möwen fliegen, Laternen an der Plattform pendeln, Fensterlicht flackert.
import { Ort, himmel, wolkenZug, voegel, wellen, rauch, fahne, schrift, ziegeldach, fass, berge, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { baueNah } from './baratie_nah.js';

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'plattform';
  if (teil === 'terrasse' || teil === 'anleger') return baueNah(b, opt, teil);
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 400 });
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, HY = 1080, rz = zufall(47);
  const SEE = [0x6fb8de, 0x5aa6d4, 0x4a94c8, 0x3c82b8];
  const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, HY - 200, 2600, [0xe4f2f4, 0xc8e6f2, 0xaedaf0, 0x96caea, 0x80bae2]);
  m0.flach(ellipse(200, 1760, 150, 150, 0, 40), 0xffffff, { alpha: 0.2 }); m0.flach(ellipse(200, 1760, 80, 80, 0, 40), 0xfffbe6);
  wolkenZug(ort, ort.schicht(3, 0.12), [{ x: -250, y: 1880, b: 480, h: 125, v: 15, seed: 2 }, { x: 560, y: 1700, b: 520, h: 130, v: 19, seed: 5 }, { x: 1180, y: 1960, b: 420, h: 105, v: 12, seed: 7 }, { x: 60, y: 1420, b: 340, h: 78, v: 23, seed: 9 }, { x: 1000, y: 1300, b: 300, h: 66, v: 17, seed: 11 }, { x: 1500, y: 1600, b: 440, h: 105, v: 21, seed: 4 }], { kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.2), { n: 6, y0: 1250, y1: 1800, groesse: 26, v: 72, kontur: 2, seed: 14 });
  // fernes Meer
  const s1 = ort.schicht(10, 0.25), m1 = s1.maler({ kontur: 2.5, dunst: [0xd2e4ee, 0.2] });
  m1.rechteck(X0, 500, X1 - X0, HY - 500, SEE[0], { kontur: 2.5 });
  berge(m1, -600, -150, HY, 80, 0x86b0a8, { seed: 3, n: 2, tief: 2, kontur: 2 });
  m1.wiege((x) => [16, 0, x * 0.03, 1.8]);
  for (let i = 0; i < 60; i++) { const y = HY - 14 - rz() * rz() * 260, x = X0 + rz() * (X1 - X0), w = 18 + rz() * 70; m1.linie([[x, y], [x + w, y]], 2.5, i % 3 ? 0xffffff : 0x5aa0cc); }
  m1.wiege(null);

  // ---- zerschnittene Galeone (zwei Hälften, jede kippt für sich) ----
  const sg = ort.schicht(16, 0.6), GY = 900;
  const haelfte = (cx, seite, winkel) => {
    const k = sg.knoten(); k.position.set(cx, GY, 0); k.scale.set(0.62, 0.62, 1);
    const m = sg.maler({ kontur: 3.5, eltern: k, dunst: [0xd2e4ee, 0.08] }), s = seite, HO = 0x8a5f40;
    // Rumpf: außen Bug/Heck gerundet, innen glatte schräge Schnittkante
    const au = s < 0 ? [[-250, 40], [-290, 150], [-270, 250], [-250, 262]] : [[230, 30], [300, 120], [330, 210], [290, 216]];
    const rumpf = s < 0 ? [[-200, -140], ...au, [10, 262], [70, -140]] : [[-70, -140], [-10, 216], ...au.slice().reverse(), [190, -140]];
    m.teil(rumpf, HO, { schatten: 8 });
    for (const y of [20, 90, 160]) m.linie([[s < 0 ? -262 : -22, y], [s < 0 ? 22 : 296, y]], 3, 0x5a3c2a);
    m.linie([[s < 0 ? -276 : -16, 204], [s < 0 ? 12 : 318, s < 0 ? 204 : 170]], 12, 0xd8b45a);
    for (let i = 0; i < 3; i++) { const x = s < 0 ? -200 + i * 70 : 80 + i * 70; m.rechteck(x - 15, 100, 30, 30, 0x2a201c, { kontur: 2.5 }); m.linie([[x, 100], [x, 130]], 2, 0x8a5f40); }
    // Schnittfläche (Inneres: Decks im Querschnitt)
    const sx = s < 0 ? [[10, 262], [70, -140], [36, -140], [-22, 250]] : [[-10, 216], [-70, -140], [-38, -140], [20, 206]];
    m.teil(sx, 0xe8c890, { kontur: 3 });
    for (const y of [30, 110, 190]) m.linie([[sx[0][0] + (sx[1][0] - sx[0][0]) * ((sx[0][1] - y) / (sx[0][1] + 140)), y], [sx[3][0] + (sx[2][0] - sx[3][0]) * ((sx[3][1] - y) / (sx[3][1] + 140)), y]], 5, 0x5a3c2a);
    // Aufbau, Mast (abgebrochen), zerrissenes Segel
    if (s < 0) { m.rechteck(-262, 262, 150, 80, 0x9a6f48, { schatten: 5, gleich: true }); for (const x of [-230, -180]) m.rechteck(x, 284, 28, 34, 0xaedaf0, { kontur: 2.5 }); m.rechteck(-272, 342, 170, 16, 0x6a4630, {}); }
    else { m.teil([[290, 216], [330, 210], [470, 290], [462, 304]], 0x6a4630, {}); m.linie([[400, 262], [330, 380]], 3, 0x3a2e28); }
    const mx = s < 0 ? -90 : 120, mh = s < 0 ? 470 : 330;
    m.teil([[mx - 13, 240], [mx + 13, 240], [mx + 9, 240 + mh], [mx + 2, 240 + mh + 26], [mx - 4, 240 + mh + 6], [mx - 10, 240 + mh + 18]], 0x7a5440, { schatten: 4, schraffur: false });
    m.rechteck(mx - 120, 240 + mh * 0.78, 240, 14, 0x6a4630, {});
    const seg = sg.maler({ kontur: 3.5, eltern: k, dunst: [0xd2e4ee, 0.08] }), sy = 240 + mh * 0.78, sl = mh * 0.5;
    seg.wiege((x, y) => { const v = Math.max(0, (sy - y) / sl); return [16 * v, 6 * v, x * 0.02 + cx, 2.1]; });
    const sp = [[mx - 110, sy], [mx + 110, sy]]; const zk = [[110, 0.55], [70, 0.9], [44, 0.6], [10, 1], [-30, 0.7], [-60, 0.95], [-110, 0.5]];
    for (const [dx, v] of zk) sp.push([mx + dx, sy - sl * v]);
    seg.teil(sp, 0xe8e0cc, { schatten: 7, schattenFarbe: 0xb8ae94 }); seg.linien([[[mx - 40, sy], [mx - 50, sy - sl * 0.6]], [[mx + 50, sy], [mx + 40, sy - sl * 0.5]]], 2.5, 0xc4b89c);
    seg.wiege(null);
    ort.jeBild((t) => { k.rotation.z = winkel + Math.sin(t * 0.8 + cx) * 0.035; k.position.y = GY - 30 + Math.sin(t * 0.6 + cx * 0.01) * 14 - 8 * Math.sin(t * 0.25); });
    return k;
  };
  haelfte(900, -1, 0.3); haelfte(1110, 1, -0.36);
  // Gischt an der Schnittstelle und Trümmer
  const gi = [];
  for (let i = 0; i < 10; i++) { const mg = sg.maler({ kontur: 2.5 }); mg.kreis(0, 0, 10, 0xf4fafa, { n: 10 }); gi.push({ mesh: mg.mesh, ph: i / 10, g: 0.6 + rz() * 0.9, dx: rz() - 0.5 }); }
  const tr = [];
  for (const [x, w, a] of [[820, 60, 0.2], [990, 70, -0.15], [1040, 50, 0.3], [1290, 70, -0.25], [1420, 50, -0.1]]) { const mt = sg.maler({ kontur: 3 }); mt.rechteck(-w / 2, -7, w, 14, 0x9a6f48, { schatten: 3, schraffur: false }); tr.push({ mesh: mt.mesh, x, a }); }
  const wg = sg.maler({ kontur: 3, dunst: [0xd2e4ee, 0.06] });
  wellen(wg, X0, X1, 850, SEE[1], { amp: 15, len: 190, yU: 500, freq: 1.3, phase: 1, seed: 3 });
  ort.jeBild((t) => {
    for (const q of gi) { const u = (t * 0.6 + q.ph) % 1; q.mesh.position.set(1010 + q.dx * 150 + q.dx * u * 100, 870 + Math.sin(Math.PI * u) * (50 + q.g * 70), 0); const g = q.g * Math.sin(Math.PI * u) + 0.001; q.mesh.scale.set(g, g, 1); }
    tr.forEach((q, i) => { q.mesh.position.set(q.x + Math.sin(t * 0.5 + i) * 16 + t * 3, 884 + Math.sin(t * 1.3 + i * 2) * 7, 0); q.mesh.rotation.z = q.a + Math.sin(t * 1.1 + i) * 0.12; });
  });

  // ---- Baratie ----
  const sb = ort.schicht(22, 0.78), kb = sb.knoten(); sb.haengeAn(kb); const BV = 130, BM = 0.7; kb.scale.set(BM, BM, 1);
  const bx = (x) => BV + BM * x, by = (y) => WY + BM * (y - WY);
  const m = sb.maler({ kontur: 4 }), WY = 640, GRUEN = 0x6fae9a, CREME = 0xf2e8d0, DACH = 0x5f9a7a;
  // Schwanzflosse (Heck)
  m.teil([[-200, WY + 100], [-330, WY + 330], [-270, WY + 250], [-250, WY + 140], [-330, WY + 40], [-200, WY + 40]], 0x6a9ab8, { glatt: 1, schatten: 7 });
  for (const [a, c] of [[[-230, WY + 130], [-300, WY + 270]], [[-235, WY + 100], [-290, WY + 170]], [[-230, WY + 80], [-300, WY + 70]]]) m.linie([a, c], 3, 0x4a7a98);
  // Rumpf
  m.teil([[-230, WY - 120], [600, WY - 120], [640, WY + 60], [610, WY + 150], [-210, WY + 150], [-250, WY + 60]], GRUEN, { glatt: 1, schatten: 10 });
  m.linie([[-236, WY + 96], [626, WY + 96]], 16, 0xf2e8d0); m.linie([[-236, WY + 84], [626, WY + 84]], 3, 0x15121a); m.linie([[-236, WY + 108], [626, WY + 108]], 3, 0x15121a);
  for (let i = 0; i < 7; i++) { m.kreis(-150 + i * 105, WY + 40, 19, 0x4a4e58, { kontur: 3, n: 16 }); m.kreis(-150 + i * 105, WY + 40, 12, 0xffe9a6, { kontur: 2, n: 12 }); }
  for (const y of [WY - 20, WY - 70]) m.linie([[-240, y], [630, y]], 2.5, 0x4f8a78);
  // Fischkopf am Bug
  m.teil([[610, WY + 270], [640, WY + 430], [690, WY + 372], [720, WY + 440], [800, WY + 280]], 0x6a9ab8, { schatten: 6 });           // Rückenflosse (hinter dem Kopf)
  m.linien([[[650, WY + 400], [670, WY + 310]], [[722, WY + 410], [730, WY + 320]]], 3, 0x4a7a98);
  const FX = 700, FY = WY + 130;
  m.teil([[540, WY - 40], [560, WY + 230], [660, WY + 330], [800, WY + 320], [900, WY + 230], [920, WY + 120], [880, WY + 30], [780, WY - 30], [640, WY - 60]], 0x7fb0cc, { glatt: 2, schatten: 12 });
  if (opt.fischgesicht) {
  m.teil([[790, WY + 70], [926, WY + 96], [900, WY + 30], [800, WY - 8]], 0x2a2a32, { glatt: 1, kontur: 3.5 });                    // Maul
  for (let i = 0; i < 5; i++) m.teil([[806 + i * 22, WY + 72 + i * 4.5], [817 + i * 22, WY + 46 + i * 5], [828 + i * 22, WY + 76 + i * 4.5]], 0xfdfaf2, { kontur: 2 });
  m.teil([[780, WY + 86], [930, WY + 112], [926, WY + 92], [790, WY + 66]], 0xe89a9a, { kontur: 3, glatt: 1 }); m.teil([[784, WY - 22], [884, WY + 14], [904, WY + 36], [796, WY - 2]], 0xe89a9a, { kontur: 3, glatt: 1 });
  m.kreis(FX + 60, WY + 210, 46, 0xfdfaf2, { kontur: 4, n: 26 }); m.kreis(FX + 72, WY + 206, 22, 0x15121a, { kontur: 0, n: 16 }); m.flach(ellipse(FX + 80, WY + 216, 7, 7, 0, 8), 0xffffff);
  } else {                                                                                       // ohne Gesicht (Regel: keine Gesichter an Schiffen): Bugluke und Bullauge
    m.teil([[790, WY + 70], [926, WY + 96], [900, WY + 30], [800, WY - 8]], 0x4a7a98, { glatt: 1, kontur: 3.5 }); m.linie([[800, WY + 30], [915, WY + 66]], 3, 0x2e5a74);
    m.kreis(FX + 60, WY + 210, 40, 0x4a4e58, { kontur: 4, n: 26 }); m.kreis(FX + 60, WY + 210, 28, 0xaedaf0, { kontur: 3, n: 20 }); m.linie([[FX + 44, WY + 198], [FX + 70, WY + 220]], 4, 0xffffff);
  }
  m.linien([[[610, WY + 20], [590, WY + 110], [612, WY + 200]], [[650, WY + 10], [632, WY + 110], [654, WY + 210]]], 4, 0x4a7a98);
  m.teil([[600, WY + 40], [520, WY - 30], [560, WY + 80]], 0x6a9ab8, { kontur: 3.5 });
  // Erdgeschoss
  const E0 = WY + 150, EH = 230, EX0 = -170, EX1 = 520;
  m.rechteck(EX0, E0, EX1 - EX0, EH, CREME, { schatten: 9, gleich: true, schraffur: 44 });
  m.rechteck(EX0 - 16, E0 - 8, EX1 - EX0 + 32, 20, 0x9a6f48, {});
  const fen = sb.maler({ kontur: 3.5 });
  for (let i = 0; i < 6; i++) { if (i === 3) continue; const x = EX0 + 62 + i * 112; m.teil([[x - 34, E0 + 50], [x + 34, E0 + 50], [x + 34, E0 + 130], [x, E0 + 168], [x - 34, E0 + 130]], 0x8a5f40, { glatt: 1 }); fen.teil([[x - 25, E0 + 58], [x + 25, E0 + 58], [x + 25, E0 + 126], [x, E0 + 154], [x - 25, E0 + 126]], 0xffe9a6, { glatt: 1, kontur: 2 }); fen.linie([[x, E0 + 58], [x, E0 + 152]], 3, 0x8a5f40); fen.linie([[x - 25, E0 + 100], [x + 25, E0 + 100]], 3, 0x8a5f40); }
  const TX = EX0 + 62 + 3 * 112;
  m.rechteck(TX - 44, E0 + 12, 88, 168, 0x8a5f40, {}); m.rechteck(TX - 34, E0 + 12, 68, 156, 0xb4553f, { kontur: 3 }); m.linie([[TX, E0 + 14], [TX, E0 + 166]], 3, 0x6a2e24); for (const sx of [-1, 1]) m.kreis(TX + sx * 9, E0 + 86, 5, 0xe8c45a, { kontur: 2, n: 8 });
  // Markise und Schild
  for (let i = 0; i < 12; i++) { const xa = EX0 - 20 + i * ((EX1 - EX0 + 40) / 12), w = (EX1 - EX0 + 40) / 12; m.teil([[xa, E0 + EH - 6], [xa + w, E0 + EH - 6], [xa + w, E0 + EH - 50], [xa + w / 2, E0 + EH - 64], [xa, E0 + EH - 50]], i % 2 ? 0xc8453c : 0xfdfaf2, { kontur: 3 }); }
  ziegeldach(m, (EX0 + EX1) / 2, E0 + EH - 4, (EX1 - EX0) * 1.12, (EX1 - EX0) * 0.72, 100, DACH, { kontur: 4, first: false });
  // Obergeschoss
  const O0 = E0 + EH + 92, OH = 170, OX0 = 20, OX1 = 330;
  m.rechteck(OX0, O0, OX1 - OX0, OH, CREME, { schatten: 8, gleich: true, schraffur: 36 });
  for (let i = 0; i < 3; i++) { const x = OX0 + 55 + i * 100; m.rechteck(x - 30, O0 + 40, 60, 84, 0x8a5f40, {}); fen.rechteck(x - 22, O0 + 48, 44, 68, 0xffe9a6, { kontur: 2 }); fen.linie([[x, O0 + 48], [x, O0 + 116]], 3, 0x8a5f40); }
  m.rechteck(OX0 - 30, O0 - 40, OX1 - OX0 + 60, 44, 0xe9d9a8, { kontur: 3.5 }); schrift(m, 'BARATIE', (OX0 + OX1) / 2, O0 - 30, 26, 0x7a3a34, { w: 6 });
  ziegeldach(m, (OX0 + OX1) / 2, O0 + OH, (OX1 - OX0) * 1.3, (OX1 - OX0) * 0.3, 130, DACH, { kontur: 4 });
  // Schornstein, Mast mit Fahne
  m.rechteck(410, E0 + EH + 60, 50, 150, 0xa8a49a, { schatten: 5, gleich: true }); m.rechteck(402, E0 + EH + 200, 66, 20, 0x8a8880, {});
  const MX = (OX0 + OX1) / 2, MT = O0 + OH + 130;
  m.rechteck(MX - 7, MT, 14, 250, 0x7a5440, { kontur: 3.5 });
  const fw = fahne(m, MX + 7, MT + 246, 170, 100, 0xfdfaf2, { kontur: 3.5, amp: 14, freq: 3.2 });
  m.wiege(fw); m.teil(ellipse(MX + 86, MT + 196, 38, 17, 0, 18), 0x7fb0cc, { kontur: 3 }); m.teil([[MX + 50, MT + 196], [MX + 28, MT + 214], [MX + 28, MT + 178]], 0x7fb0cc, { kontur: 3 }); m.flach(ellipse(MX + 106, MT + 200, 4, 4, 0, 8), 0x15121a); m.wiege(null);
  sb.haengeAn(null);
  rauch(ort, sb, bx(435), by(E0 + EH + 226), { groesse: 0.7, hoehe: 380, drift: 150, dauer: 7, n: 7 });
  ort.jeBild((t) => { const a = Math.sin(t * 0.85) * 0.012; kb.rotation.z = a; kb.position.set(BV + BM * (200 * (1 - Math.cos(a)) + WY * Math.sin(a)), WY * (1 - BM) + Math.sin(t * 0.85 + 1) * 7 - BM * 200 * Math.sin(a), 0); const f = 1 + 0.02 * Math.sin(t * 9) * Math.sin(t * 3.7); fen.mesh.scale.set(1, f, 1); fen.mesh.position.y = (E0 + 100) * (1 - f); });
  const wb = ort.schicht(26, 0.85); wellen(wb.maler({ kontur: 3.5 }), X0, X1, 640, SEE[2], { amp: 22, len: 260, yU: 100, versatz: 90, freq: 1.15, phase: 2.2, seed: 4 });

  if (teil !== 'weit') {
  // ---- Plattform (Steg) vorn ----
  const sp = ort.schicht(30, 1), mp = sp.maler({ kontur: 4.5 }), PL = -560, PR = 880, PO = 470, PU = 300, HO = 0xc8a070;
  for (const x of [-420, -160, 100, 360, 620, 840]) { mp.rechteck(x - 22, 40, 44, PU - 30, 0x7a5440, { schatten: 6, gleich: true }); mp.rechteck(x - 28, 150, 56, 18, 0x4a4e58, { kontur: 3 }); }
  mp.teil([[PL, PU], [PR, PU], [PR - 70, PO], [PL, PO]], HO, {});
  for (let i = 1; i < 6; i++) { const y = PU + ((PO - PU) * i) / 6; mp.linie([[PL, y], [PR - 70 * (i / 6), y]], 3, 0x9a7450); for (let k = 0; k < 5; k++) { const x = PL + ((k * 331 + i * 173) % (PR - PL - 100)); mp.linie([[x, y], [x + 8, y + (PO - PU) / 6]], 2.5, 0x9a7450); } }
  mp.flach([[PR - 330, PU], [PR, PU], [PR - 70, PO], [PR - 300, PO]], 0xa8845a, { art: 2 });
  mp.rechteck(PL, PU - 46, PR - PL, 46, 0xa87a4c, { schatten: 5, gleich: true });
  for (let x = PL + 60; x < PR; x += 120) mp.linie([[x, PU - 46], [x, PU]], 3, 0x7a5440);
  // Poller mit Tau und Laternenpfähle
  for (const x of [-300, 780]) { mp.rechteck(x - 20, PO - 6, 40, 80, 0x7a5440, { schatten: 5, gleich: true }); mp.rechteck(x - 26, PO + 70, 52, 16, 0x5a3c2a, {}); for (let i = 0; i < 3; i++) mp.linie([[x - 24, PO + 16 + i * 12], [x + 24, PO + 20 + i * 12]], 7, 0xd8c090); }
  fass(mp, -190, PO - 20, 170, 240, {}); fass(mp, 690, PO - 10, 160, 226, { holz: 0x8a6444 });
  const lat = [];
  for (const x of [-420, 840]) {
    mp.rechteck(x - 9, PO - 10, 18, 420, 0x7a5440, {}); mp.linie([[x, PO + 400], [x + 70, PO + 400]], 9, 0x15121a); mp.linie([[x, PO + 400], [x + 70, PO + 400]], 5, 0x7a5440);
    const kl = sp.knoten(); kl.position.set(x + 64, PO + 398, 0); const ml = sp.maler({ kontur: 3, eltern: kl });
    ml.linie([[0, 0], [0, -26]], 3, 0x3a2e28); ml.flach(ellipse(0, -64, 60, 60, 0, 22), 0xffdc78, { alpha: 0.16 }); ml.rechteck(-20, -38, 40, 12, 0x3a3432, {}); ml.teil([[-17, -38], [17, -38], [21, -92], [-21, -92]], 0xffe9a6, {}); ml.rechteck(-22, -102, 44, 10, 0x3a3432, {});
    lat.push(kl);
  }
  ort.jeBild((t) => lat.forEach((k, i) => { k.rotation.z = Math.sin(t * 1.5 + i * 1.7) * 0.2; }));
  }
  // vorderste Welle
  const wv = ort.schicht(82, 1.1); wellen(wv.maler({ kontur: 4.5 }), X0 - 100, X1 + 100, 190, SEE[3], { amp: 30, len: 360, yU: -700, versatz: 40, freq: 0.95, phase: 4, seed: 5 });
  return ort.fertig({ plattform: [300, 400], boot: [900, 215], baratie_tuer: [bx(TX), by(E0)], galeone: [1010, 930], fischkopf: [bx(FX + 60), by(WY + 210)], plattform_links: [-100, 400], plattform_rechts: [640, 400], horizont: [540, HY] });
}
