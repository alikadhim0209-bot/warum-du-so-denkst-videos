// marinehof.js – Innenhof eines Marinestützpunkts: hohe Mauer mit Zinnen, Tor, Turm mit Marine-Flagge, rundes
// Hauptgebäude mit Schriftzug „MARINE“, staubiger Boden, brennende Sonne. Den Pfahl baut ein anderer Agent (Anker `pfahl`).
// o1c-Ausbau (ruffyleben01 D03/D04): Pfahl mit Querbalken + Fesselseilen (opt.seile:false = Seile weg, nach D04), Marine-Drill im Hof (kleine Soldaten), Hitzeflimmern,
// opt.teil: 'hof' (Standard: Blick vom Hof auf Mauer, Tor, Turm) | 'aussen' (Blick von draußen ÜBER die Mauerkrone: vorn die Außenmauer mit Zinnen und Moos, dahinter der Hof; Kamera weit, z. B. zoom 0.55, y 900).
// Anker: pfahl, tor, turm, flagge, mauer_oben, links, rechts, fessel [540,1180] (Seile am Querbalken), hand_L [470,1060], hand_R [610,1060] (Fessel-Punkte), krone [540,380] (Oberkante der Außenmauer bei teil:aussen)
// Bewegung: Flagge und Wimpel flattern, Sonnenstrahlen drehen, Wolken ziehen, Möwen fliegen, Palmen wiegen,
// Wachsoldat läuft auf der Mauer hin und her, Staub weht über den Hof, trockenes Gras zittert, Steppenläufer rollt.
import { Ort, himmel, wolkenZug, voegel, treiben, staub, figurGeht, figurWacht, bueschel, stein, fahne, schrift, fass, kiste, blattForm, wind, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { mann, seil as seilBand, mod } from './o1_teile.js';

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 400 });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, WY = 560, MO = 1180, rz = zufall(37), STEIN = 0xdcd2ba, BLAU = 0x3f6aa8;
  const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, 900, 2600, [0xfbf0d2, 0xe8f0e0, 0xc8e6ee, 0xaad8ee, 0x90c8ea]);
  const SO = [210, 1730];
  const ms = s0.maler({ kontur: 0 });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; ms.flach([[0, 0], [Math.cos(a) * 520, Math.sin(a) * 520], [Math.cos(a + 0.13) * 520, Math.sin(a + 0.13) * 520]], 0xfff6c8, { alpha: 0.32 }); }
  ms.mesh.position.set(SO[0], SO[1], 0);
  const mz = s0.maler({ kontur: 0 });
  mz.flach(ellipse(0, 0, 215, 215, 0, 48), 0xfff6c8, { alpha: 0.3 }); mz.flach(ellipse(0, 0, 160, 160, 0, 48), 0xfff6c8, { alpha: 0.4 }); mz.teil(ellipse(0, 0, 112, 112, 0, 48), 0xfff2a8, { kontur: 3, konturFarbe: 0xd8a84a });
  mz.mesh.position.set(SO[0], SO[1], 0);
  ort.jeBild((t) => { ms.mesh.rotation.z = t * 0.12; const p = 1 + 0.05 * Math.sin(t * 2.2); mz.mesh.scale.set(p, p, 1); });
  wolkenZug(ort, ort.schicht(3, 0.12), [{ x: 500, y: 2010, b: 420, h: 100, v: 14, seed: 2 }, { x: 1150, y: 1640, b: 360, h: 84, v: 18, seed: 5 }, { x: -260, y: 1420, b: 300, h: 66, v: 11, seed: 7 }, { x: 1500, y: 1900, b: 380, h: 90, v: 16, seed: 3 }], { kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.2), { n: 5, y0: 1350, y1: 1850, groesse: 22, v: 66, kontur: 2, seed: 6 });

  // ---- hinter der Mauer: Hauptgebäude, Turm, Palmen ----
  const s1 = ort.schicht(10, 0.55), m1 = s1.maler({ kontur: 3.5, dunst: [0xe6eef0, 0.14] });
  const palme = (m, x, y, h, seed) => {
    const r = zufall(seed), pl = []; for (let i = 0; i <= 8; i++) pl.push([x + Math.sin(i / 8 * 1.2) * h * 0.08, y + (h * i) / 8]);
    m.wiege(wind(y, h, h * 0.04, { phase: x * 0.01, freq: 1.2, pot: 2 })); m.linie(pl, [30, 18], m.kf); m.linie(pl, [23, 12], 0xa8845a);
    for (let i = 1; i < 8; i++) m.linie([[pl[i][0] - 10, pl[i][1]], [pl[i][0] + 10, pl[i][1] + 4]], 2, 0x7a5a42);
    const [tx, ty] = pl[8];
    for (let i = 0; i < 7; i++) {
      const a = -0.5 + (i / 6) * (Math.PI + 1.0), L = h * (0.4 + 0.1 * r()), pts = [], un = [];
      m.wiege((px, py) => { const d = Math.hypot(px - tx, py - ty) / L; return [h * 0.02, -h * 0.035 * d * d, i * 0.9 + x * 0.01, 1.7]; });
      for (let k = 0; k <= 8; k++) { const u = k / 8, bx = tx + Math.cos(a) * L * u, by = ty + Math.sin(a) * L * u - L * 0.45 * u * u; pts.push([bx, by + L * 0.07 * Math.sin(Math.PI * u) + 3]); un.push([bx, by - L * 0.09 * Math.sin(Math.PI * u) - (k % 2) * L * 0.05]); }
      m.teil([...pts, ...un.reverse()], i % 2 ? 0x6aa860 : 0x5a9a54, { kontur: 2.5 });
    }
    m.wiege(null);
    for (const [dx, dy] of [[-10, -12], [12, -16]]) m.kreis(tx + dx, ty + dy, 12, 0x8a6a4a, { kontur: 2.5, n: 12 });
  };
  palme(m1, -150, MO - 260, 620, 3); palme(m1, 1010, MO - 300, 640, 5); palme(m1, 1400, MO - 240, 600, 8);
  // rundes Hauptgebäude mit Kuppel und Schriftzug
  const HX = 330, HB = 520;
  m1.rechteck(HX - HB / 2, 700, HB, 800, 0xeee8da, { schatten: 12, gleich: true, schraffur: 70 });
  for (const y of [1010]) for (let i = 0; i < 5; i++) { const x = HX - HB / 2 + 60 + i * 100; m1.teil([[x - 22, y], [x + 22, y], [x + 22, y + 60], [x, y + 86], [x - 22, y + 60]], 0x7a9ab8, { kontur: 3, glatt: 1 }); m1.linie([[x, y], [x, y + 84]], 2.5, 0x3a4a60); }
  m1.rechteck(HX - HB / 2, 1436, HB, 30, BLAU, { kontur: 3 }); m1.rechteck(HX - HB / 2, 1240, HB, 22, BLAU, { kontur: 3 });
  m1.rechteck(HX - HB / 2 - 14, 1500, HB + 28, 34, 0xd8d0be, { kontur: 3.5 });
  m1.teil(ellipse(HX, 1534, 190, 150, 0, 40).filter(([, y]) => y >= 1533), BLAU, { kontur: 3.5, schatten: 10 });
  m1.rechteck(HX - 5, 1680, 10, 130, 0x5a4a40, { kontur: 2.5 });
  fahne(m1, HX + 5, 1806, 110, 26, 0xf4f4f0, { kontur: 2.5, amp: 9, freq: 3.6 });
  schrift(m1, 'MARINE', HX - 20, 1318, 80, BLAU, { w: 15 });
  // Turm
  const TX = 770, TB = 250, TO = 1470;
  m1.rechteck(TX - TB / 2, 700, TB, TO - 700, STEIN, { schatten: 10, gleich: true, schraffur: 60 });
  for (let r = 0; r < 14; r++) { const y = 740 + r * 66; m1.linie([[TX - TB / 2, y], [TX + TB / 2, y]], 2, 0xb4a88c); for (let c = 0; c < 3; c++) { const x = TX - TB / 2 + (c + (r % 2 ? 0.5 : 1)) * (TB / 3.5); m1.linie([[x, y], [x, y + 66]], 2, 0xb4a88c); } }
  for (const y of [1320]) { m1.teil([[TX - 30, y], [TX + 30, y], [TX + 30, y + 70], [TX, y + 104], [TX - 30, y + 70]], 0x3a4250, { kontur: 3.5, glatt: 1 }); m1.rechteck(TX - 40, y - 12, 80, 12, 0xc4b89c, { kontur: 3 }); }
  m1.rechteck(TX - TB / 2 - 22, TO, TB + 44, 40, 0xcfc4a8, { kontur: 3.5, schatten: 5, gleich: true });
  for (let i = 0; i < 5; i++) m1.rechteck(TX - TB / 2 - 22 + i * ((TB + 44 - 42) / 4), TO + 40, 42, 50, STEIN, { kontur: 3.5, schatten: 4, gleich: true });
  m1.teil([[TX - 90, TO + 40], [TX + 90, TO + 40], [TX, TO + 210]], 0x4a6a9a, { kontur: 3.5, schatten: 9 });
  // Flaggenmast mit Marine-Flagge
  const FY = TO + 410;
  m1.rechteck(TX - 6, TO + 200, 12, FY - TO - 190, 0x5a4a40, { kontur: 3 }); m1.kreis(TX, FY + 16, 11, 0xe8c45a, { kontur: 3, n: 12 });
  const mfl = s1.maler({ kontur: 3.5, dunst: [0xe6eef0, 0.1] });
  const fw = fahne(mfl, TX + 6, FY, 270, 164, 0xf6f6f2, { kontur: 3.5, amp: 18, freq: 3 });
  mfl.wiege(fw);
  const ex = TX + 140, ey = FY - 56;                                                                     // Möwen-Zeichen (frei nachgebaut)
  const fluegel = (s) => { const pl = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pl.push([ex + s * u * 86, ey + Math.sin(u * Math.PI * 0.9) * 30 - u * 14]); } return pl; };
  for (const s of [-1, 1]) mfl.linie(fluegel(s), [20, 5], BLAU);
  mfl.flach(ellipse(ex, ey - 2, 15, 19, 0, 16), BLAU);
  schrift(mfl, 'MARINE', ex, FY - 138, 34, BLAU, { w: 7.5 });
  mfl.wiege(null);
  // Wachsoldat auf der Mauer
  const s15 = ort.schicht(15, 1);
  figurGeht(ort, ort.figur('marine_a', 15, 1, { x: 300, y: MO - 40, massstab: 0.135 }), { x0: 300, x1: 660, y: MO - 40, dauer: 8, pause: 2, seed: 3 });          // Wachen patrouillieren hinter den Zinnen
  figurGeht(ort, ort.figur('marine_b', 16, 1, { x: 1280, y: MO - 40, massstab: 0.138 }), { x0: 1280, x1: 920, y: MO - 40, dauer: 8, pause: 2.4, phase: 3, seed: 8 });

  // ---- Mauer ----
  const s2 = ort.schicht(20, 1), m = s2.maler({ kontur: 4 });
  m.rechteck(X0, WY, X1 - X0, MO - WY, STEIN, { kontur: 0 });
  for (let r = 0; r < 10; r++) {
    const y = WY + r * 62; m.linie([[X0, y], [X1, y]], 2.5, 0xb8ac90);
    for (let x = X0 + (r % 2) * 70; x < X1; x += 140) { m.linie([[x, y], [x, y + 62]], 2.5, 0xb8ac90); if (rz() > 0.82) m.flach(R(x + 4, y + 4, x + 136, y + 58), 0xcfc4a8); if (rz() > 0.9) m.flach(R(x + 4, y + 4, x + 136, y + 58), 0xc4b89c, { art: 2 }); }
  }
  m.flach(R(X0, MO - 60, X1, MO), 0xb8a98a); m.flach(R(X0, MO - 120, X1, MO - 60), 0xa89a7c, { art: 2 });
  m.flach(R(X0, WY, X1, WY + 36), 0xc4b89c, { art: 2 });
  m.linien([[[700, 1100], [716, 1040], [700, 1000], [724, 950]], [[716, 1040], [742, 1020]], [[-120, 900], [-100, 850], [-124, 800]], [[1260, 1060], [1240, 990], [1262, 950]]], 3, 0x8a7e64);
  m.rechteck(X0, MO - 14, X1 - X0, 44, 0xcfc4a8, { kontur: 4, schatten: 5, gleich: true });
  for (let x = X0 + 20; x < X1; x += 150) m.rechteck(x, MO + 30, 84, 62, STEIN, { kontur: 4, schatten: 5, gleich: true });
  m.rechteck(X0, 836, X1 - X0, 26, BLAU, { kontur: 3 });
  // Tor
  const GX = 215, GB = 270, GH = 430;
  const bogen = (w, h) => { const p = [[GX - w / 2, WY], [GX + w / 2, WY]]; for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI; p.push([GX + Math.cos(a) * w / 2, WY + h - w / 2 + Math.sin(a) * w / 2]); } return p; };
  m.teil(bogen(GB + 70, GH + 35), 0xc4b89c, { kontur: 4 });
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; m.linie([[GX + Math.cos(a) * GB / 2, WY + GH - GB / 2 + Math.sin(a) * GB / 2], [GX + Math.cos(a) * (GB / 2 + 35), WY + GH - GB / 2 + Math.sin(a) * (GB / 2 + 35)]], 2.5, 0x8a7e64); }
  m.teil(bogen(GB, GH), 0x8a6444, { kontur: 4 });
  for (let i = 1; i < 8; i++) { const x = GX - GB / 2 + (GB * i) / 8, hh = GH - GB / 2 + Math.sqrt(Math.max(0, (GB / 2) ** 2 - (x - GX) ** 2)); m.linie([[x, WY], [x, WY + hh]], i === 4 ? 5 : 2.5, i === 4 ? 0x2a201c : 0x5a4030); }
  for (const y of [WY + 80, WY + 250]) m.rechteck(GX - GB / 2 + 3, y, GB - 6, 26, 0x4a4e58, { kontur: 3 });
  for (const sx of [-1, 1]) { m.kreis(GX + sx * 30, WY + 190, 17, 0x8a8e98, { kontur: 3, n: 16 }); m.kreis(GX + sx * 30, WY + 190, 9, 0x8a6444, { kontur: 2.5, n: 12 }); for (const y of [WY + 93, WY + 263]) for (const dx of [40, 100]) m.kreis(GX + sx * dx, y, 5, 0x2a2c34, { kontur: 0, n: 8 }); }
  m.flach(R(GX + GB * 0.2, WY, GX + GB / 2, WY + GH - GB / 2), 0x5a4030, { art: 2 });
  m.rechteck(GX - 110, WY + GH + 62, 220, 70, 0xf6f6f2, { kontur: 3.5 }); schrift(m, 'MARINE', GX, WY + GH + 80, 34, BLAU, { w: 7 });
  // Wimpel an der Mauer (flattern)
  const mw = s2.maler({ kontur: 3 });
  for (const x of [615, 1010, 1390, -330]) { mw.rechteck(x - 4, MO + 30, 8, 150, 0x5a4a40, {}); const w = fahne(mw, x + 4, MO + 176, 84, 46, BLAU, { kontur: 3, amp: 9, freq: 3.8, phase: x }); }

  // ---- Boden ----
  const s3 = ort.schicht(30, 1), mb = s3.maler({ kontur: 4 });
  mb.rechteck(X0, ort.y0 - 100, X1 - X0, WY - ort.y0 + 100, 0xe8d8b0, { kontur: 0 });
  mb.linie([[X0, WY], [X1, WY]], 5, 0x15121a);
  mb.flach(R(X0, WY - 26, X1, WY - 2), 0xcdb98c); mb.flach(R(X0, WY - 70, X1, WY - 26), 0xcdb98c, { art: 2 });
  for (let i = 0; i < 90; i++) { const y = WY - 40 - rz() * 900, sc = 0.5 + (WY - y) / 700, x = X0 + rz() * (X1 - X0); if (i % 4 === 0) stein(mb, x, y, 26 * sc, 12 * sc, 0xc8bca0, { kontur: 2.4 * sc }); else mb.linie([[x, y], [x + (30 + rz() * 60) * sc, y + 2]], 3 * sc, i % 3 ? 0xd4c296 : 0xf4e8c8); }
  mb.linien([[[330, 300], [390, 270], [420, 210], [500, 190]], [[390, 270], [370, 220]], [[820, 120], [870, 80], [860, 20], [930, -30]], [[-200, 200], [-140, 160], [-150, 100]]], 3, 0xb8a47c);
  for (const [x, y] of [[40, 552], [470, 556], [760, 552], [1160, 556], [-300, 552], [1420, 552], [90, 300], [960, 240]]) bueschel(mb, x, y, 40, 0xc8b86a, { kontur: 2.4, n: 4 });
  fass(mb, 965, 512, 96, 128, { kontur: 4 }); fass(mb, 1045, 496, 90, 120, { kontur: 4, holz: 0x8a6444 }); kiste(mb, 880, 500, 100, 96, { kontur: 4 });
  fass(mb, -180, 508, 96, 128, { kontur: 4 }); kiste(mb, -290, 504, 120, 110, { kontur: 4 });
  // Platz des Pfahls: dunkler Fleck (festgetretene Erde)
  mb.flach(ellipse(540, 398, 150, 26, 0, 30), 0xd4c296, { art: 2 }); mb.flach(ellipse(540, 398, 110, 18, 0, 30), 0xd4c296);
  figurWacht(ort, ort.figur('marine_a', 31, 1, { x: 452, y: 540, massstab: 0.15, aendern: { frisur: { art: 'stachel', farbe: 0x2a2420, len: 0.2, n: 11, pony: false } } }), { seed: 5, schatten: s3 });   // Torwache
  staub(ort, s3, { n: 10, y: 400, streu: 330, v: 120, farbe: 0xf0e2c0 });
  treiben(ort, ort.schicht(84, 1.05), { n: 9, farben: [0x8fb86a, 0xd8c08a, 0xb8a070], bereich: [X0, 300, X1, 1500], v: 170, fall: 14, groesse: 22, seed: 8 });   // Palmblätter und Sand im Wind
  // Steppenläufer rollt
  const ks = s3.knoten(), mst = s3.maler({ kontur: 2.5, eltern: ks });
  for (let i = 0; i < 9; i++) { const a = i * 0.7; mst.linie(ellipse(Math.cos(a) * 6, Math.sin(a) * 6, 26 - (i % 3) * 5, 20 - (i % 2) * 4, a, 12).concat([[0, 0]]), 2.5, i % 2 ? 0xa88a52 : 0x8a6e3e); }
  ort.jeBild((t) => { const x = ort.x0 - 100 + ((t * 120 + 400) % (ort.breite + 200)); ks.position.set(x, 250 + Math.abs(Math.sin(t * 3.1)) * 34, 0); ks.rotation.z = -t * 4; });
  // ---- Pfahl (Zoro): Balken, Querholz, Eisenbänder, Fesselseile; Zoro steht davor (Ebene 60), Pfahl hinter ihm
  const sP = ort.schicht(32, 1), mP = sP.maler({ kontur: 4 });
  mP.flach(ellipse(540, 392, 150, 20, 0, 24), 0x8a7e64, { alpha: 0.55 });
  for (const [dx, w, h] of [[-92, 56, 26], [80, 64, 30], [-30, 44, 20], [124, 40, 18]]) stein(mP, 540 + dx, 388, w, h, 0xbcae92, { kontur: 3 });
  mP.teil([[500, 392], [580, 392], [574, 1400], [506, 1404]], 0x9a6e48, { kontur: 4.5, schatten: 12, schraffur: 38 });
  for (let i = 0; i < 9; i++) { const y = 460 + i * 108; mP.linie([[512, y], [530 + (i % 3) * 4, y + 70]], 2.4, 0x5a3e28); }
  for (const y of [480, 760, 1040]) mP.rechteck(498, y, 84, 26, 0x4a4e58, { kontur: 3 });
  mP.teil([[372, 1170], [708, 1170], [712, 1242], [368, 1246]], 0x8a5e3e, { kontur: 4.5, schatten: 10, schraffur: 30 });        // Querholz
  for (const x of [400, 680]) mP.kreis(x, 1208, 9, 0x2a2c34, { kontur: 0, n: 8 });
  mP.teil([[486, 1400], [594, 1400], [570, 1450], [510, 1450]], 0x7a5434, { kontur: 3.5 });
  if (opt.seile !== false) {
    const kS = sP.knoten(); kS.position.set(0, 0, 0); const mS = sP.maler({ eltern: kS, kontur: 0 });
    for (const [x0, x1] of [[404, 462], [676, 618]]) { const pl = [[x0, 1176], [x0 + (x1 - x0) * 0.5 + 6, 1110], [x1, 1062]]; mS.linie(pl, 12, 0x15121a); mS.linie(pl, 7, 0xc8b078); for (let k = 0; k < 6; k++) { const u = k / 6; mS.linie([[x0 + (x1 - x0) * u - 4, 1176 - 114 * u], [x0 + (x1 - x0) * u + 4, 1176 - 114 * u - 8]], 2, 0x8a7448); } }
    mS.linie([[470, 1074], [610, 1074]], 12, 0x15121a); mS.linie([[470, 1074], [610, 1074]], 7, 0xc8b078);                       // Handfessel
    for (const x of [540]) mS.linie([[x, 1070], [x, 1174]], 10, 0x15121a), mS.linie([[x, 1070], [x, 1174]], 5.4, 0xc8b078);
    ort.jeBild((t) => { kS.position.x = Math.sin(t * 0.9) * 1.5; });
  }
  // ---- Marine-Drill und Alltag im Hof (kleine Soldaten, Skelett-frei aber mit Rolle)
  const sK = ort.schicht(33, 1), BL = 0x3f6aa8, WE = 0xf4f4f0;
  for (const [x, y, tun, ph, w] of [[-120, 330, 'gehen', 0, 360], [1180, 315, 'gehen', 1.4, 280], [1000, 335, 'fegen', 0, 0], [-300, 345, 'hammer', 0.7, 0]]) mann(ort, sK, x, y, 96, { tun, hemd: tun === 'fegen' ? 0xd8d0b8 : WE, hose: BL, hut: tun === 'gehen' ? WE : undefined, haar: 0x2a2420, phase: ph, weg: w, tempo: 0.7 });
  // Hitzeflimmern: helle Wellenbänder über dem Boden
  const sH = ort.schicht(34, 1.02);
  for (let i = 0; i < 3; i++) { const m = sH.maler({ kontur: 0, ohneTon: true }), y = 560 + i * 46; const pl = []; for (let x = X0; x <= X1; x += 60) pl.push([x, Math.sin(x * 0.02 + i) * 6]); m.linie(pl, 5, 0xfff8e0, { alpha: 0.28 }); m.mesh.position.y = y; ort.jeBild((t) => { m.mesh.position.x = Math.sin(t * 1.3 + i * 2) * 26; m.mesh.position.y = y + Math.sin(t * 2.1 + i) * 5; }); }
  // ---- Blick von draußen über die Mauerkrone
  if (opt.teil === 'aussen') {
    const sA = ort.schicht(84, 1.12), mA = sA.maler({ kontur: 4.5, ohneTon: true }), KY = 380;
    mA.rechteck(X0 - 200, -1800, X1 - X0 + 400, KY + 1800, 0xd2c6a8, { kontur: 0 });
    for (let r = 0; r < 20; r++) { const y = KY - 62 - r * 70; mA.linie([[X0 - 200, y], [X1 + 200, y]], 3, 0xb0a384); for (let x = X0 + (r % 2) * 80; x < X1; x += 160) { mA.linie([[x, y], [x, y + 70]], 3, 0xb0a384); if (rz() > 0.8) mA.flach(R(x + 4, y + 4, x + 156, y + 66), rz() > 0.5 ? 0xc4b898 : 0xdcd2b8); } }
    mA.flach(R(X0 - 200, KY - 700, X1 + 200, KY - 330), 0x4a7a5a, { alpha: 0.18, art: 2 });                                  // Feuchtigkeit/Algen am Fuß (Wasserlinie draußen)
    for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = KY - 600 - rz() * 120; mA.linie([[x, y], [x + 6, y + 40], [x - 2, y + 80]], 4, i % 2 ? 0x4a7a4a : 0x6a9a58); }
    mA.rechteck(X0 - 200, KY - 56, X1 - X0 + 400, 70, 0xe0d6bc, { kontur: 4.5, schatten: 6, gleich: true });                       // Mauerkrone
    for (let x = X0 + 30; x < X1; x += 220) { mA.rechteck(x, KY + 14, 130, 78, 0xdcd2ba, { kontur: 4.5, schatten: 6, gleich: true }); mA.linie([[x + 20, KY + 30], [x + 24, KY + 70]], 2.4, 0xa89a7c); }   // Zinnen
    for (const [x, y] of [[430, KY - 30], [980, KY - 10], [-250, KY - 30]]) { mA.linie([[x, y], [x + 30, y - 24], [x + 20, y - 54]], 3, 0x8a7e64); }
    for (const x of [140, 760, 1400]) bueschel(mA, x, KY + 14, 40, 0x8a9a52, { kontur: 2.4, n: 4 });                          // Gras auf der Krone
      }
  return ort.fertig({ pfahl: [540, 400], fessel: [540, 1180], hand_L: [470, 1074], hand_R: [610, 1074], krone: [540, 380], tor: [GX, WY], turm: [TX, TO], flagge: [TX + 140, FY - 80], mauer_oben: [540, MO + 30], links: [250, 400], rechts: [830, 400] });
}
