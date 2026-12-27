// alvida_schiff.js – Das Piratenschiff der Alvida (East Blue, Szene D02) für ruffyleben01: Deck von der Seite/innen, plump und rosa (gedämpft), helle Planken, schwarze Flagge mit Totenkopf+Schleife.
// Mittag, strahlend, Meerblau. Dahinter: offenes Meer bis zum Horizont, ein Marineschiff fährt fern vorbei, Möwen, Wolken.
// Bühne (boden 400): Figuren stehen auf dem Deck (y 330–470). Hinten: rosa Reling (Oberkante 690) mit Kanonen; links Großmast mit Segel + Wanten, rechts kleiner Fockmast, rechts hinten Steuerrad.
// opt.marineX (x des Marineschiffs bei t = opt.t0, Standard 850 / 0; Szenenstart in Filmzeit als t0 angeben, das Schiff gleitet danach 8 px/s nach rechts). opt.zeit: 'mittag' (Standard). Anker: mitte [540,400], mast [700,400], reling [540,690], fass [330,430] (Start des Fasses), steuer [1650,400], horizont [540,960], marineschiff [850,964], flagge [700,2330], kanone [1220,560], kiste, luke [1120,380]
// Bewegung: Segel blähen sich, Flagge/Wimpel flattern, Wellen wogen (3 Bänder), Horizont/Meer schaukeln leicht (Deck-Neigung), Marineschiff gleitet, Möwen kreisen, Wolken ziehen,
//   Seile schwingen, Piraten im Hintergrund (Schrubber, Hammer, Späher, Fass tragen), Fahnen-Wimpel an Wanten, Gischt-Spritzer an der Bordwand.
import { Ort, himmel, wolkenZug, voegel, wellen, fass, kiste, fahne, schrift, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { mann, planken, seil, poller, mod, sm } from './o1_teile.js';

const PINK = 0xd89aa2, PINKD = 0xb27a86, HOLZ = 0xb08458, HOLZD = 0x7a5a3a, SEGEL = 0xf4e6d8, MEER = [0x68bfe6, 0x52aedc, 0x3f9bd0, 0x2f88c2];

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 3600, hoehe: 3000, boden: 400, y0: -400 });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, HY = 960, DR = 520, RT = 690, rz = zufall(88);
  // ---------------------------------------------------------------- Himmel, Sonne, Wolken, Möwen (schaukeln mit dem Schiff)
  const sh = ort.schicht(0, 0.12), kh = sh.knoten(); sh.haengeAn(kh);
  himmel(sh.maler({ kontur: 0 }), X0 - 300, X1 + 300, HY - 200, 3400, [0xdff2f8, 0xc4e8f6, 0xa8dcf2, 0x8ccdec, 0x72bde6]);
  const so = sh.maler({ kontur: 0 }); so.flach(ellipse(1750, 2000, 170, 170, 0, 40), 0xffffff, { alpha: 0.2 }); so.flach(ellipse(1750, 2000, 110, 110, 0, 40), 0xfff4b8); so.flach(ellipse(1750, 2000, 128, 128, 0, 40), 0xfff9d8, { alpha: 0.35 });
  wolkenZug(ort, sh, [{ x: -900, y: 1650, b: 520, h: 130, v: 16, seed: 2 }, { x: 100, y: 1250, b: 460, h: 110, v: 20, seed: 5 }, { x: 900, y: 2150, b: 560, h: 140, v: 13, seed: 7 }, { x: 1700, y: 1500, b: 420, h: 100, v: 24, seed: 9 }, { x: 2500, y: 2300, b: 400, h: 90, v: 18, seed: 4 }], { kontur: 3 });
  voegel(ort, sh, { n: 7, y0: 1150, y1: 2000, groesse: 30, v: 75, kontur: 2, seed: 7 });
  // Meer: drei Wellenbänder + ferner Streifen, Marineschiff am Horizont
  const sm0 = ort.schicht(4, 0.3), km = sm0.knoten(); sm0.haengeAn(km);
  const mm = sm0.maler({ kontur: 2.5 });
  mm.rechteck(X0 - 300, -700, X1 - X0 + 600, HY + 700, MEER[0], { kontur: 2.5 });
  mm.flach(R(X0 - 300, HY - 28, X1 + 300, HY), 0xe8f6fa); mm.linie([[X0 - 300, HY], [X1 + 300, HY]], 3, 0x6aa8c8);
  for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = HY - 20 - rz() * 190, w = 30 + rz() * 80; mm.linie([[x, y], [x + w, y]], 2.5, i % 3 ? 0xffffff : 0x3f9bd0); }
  // Marineschiff (klein, fern): weißes Segel, blaues Möwen-Zeichen
  const ksch = sm0.knoten(); sm0.haengeAn(ksch);
  const ms = sm0.maler({ kontur: 2.2, dunst: [0xd8eef6, 0.2] });
  ms.teil([[-120, 0], [130, 0], [150, 40], [-100, 40]], 0x6a5a4a, { kontur: 2.5, schatten: 4, schraffur: false }); ms.rechteck(-120, 24, 270, 8, 0xf6f6f2, { kontur: 1.5 });
  ms.rechteck(-6, 40, 12, 250, 0x5a4a40, { kontur: 2.2 });
  ms.teil([[-96, 80], [96, 80], [86, 250], [-86, 250]], 0xf8f8f4, { kontur: 2.5, schatten: 8, schraffur: false });
  ms.teil([[-70, 262], [70, 262], [60, 330], [-60, 330]], 0xf8f8f4, { kontur: 2.5 });
  for (const sg of [-1, 1]) ms.linie([[sg * 4, 180], [sg * 36, 200], [sg * 56, 186]], 6, 0x3f6aa8);
  ms.rechteck(-80, 152, 160, 6, 0x3f6aa8, { kontur: 0 }); ms.rechteck(-60, 296, 120, 5, 0x3f6aa8, { kontur: 0 });
  ms.linie([[0, 330], [0, 372]], 4, 0x5a4a40); fahne(ms, 2, 372, 46, 24, 0xf8f8f4, { kontur: 2, amp: 5, freq: 4 });
  sm0.haengeAn(null); sm0.haengeAn(km);
  ort.jeBild((t) => { ksch.position.set((opt.marineX ?? 850) + (t - (opt.t0 ?? 0)) * 8, HY + 4 + Math.sin(t * 1.2) * 3, 0); ksch.rotation.z = Math.sin(t * 1.2 + 1) * 0.015; });
  const w1 = sm0.maler({ kontur: 3 }), w2 = sm0.maler({ kontur: 3.5 });
  wellen(w1, X0 - 300, X1 + 300, 840, MEER[1], { amp: 14, len: 190, yU: 700, freq: 1.5, seed: 4 });
  wellen(w2, X0 - 300, X1 + 300, 740, MEER[2], { amp: 22, len: 270, yU: 560, freq: 1.2, phase: 1.7, versatz: 90, seed: 5 });
  sm0.haengeAn(null); sh.haengeAn(null);
  ort.jeBild((t) => { const a = Math.sin(t * 0.8) * 0.012, y = Math.sin(t * 0.8 + 1.2) * 14; for (const k of [kh, km]) { k.rotation.z = a; k.position.set(540 - (540 * Math.cos(a) - HY * Math.sin(a)), HY - (540 * Math.sin(a) + HY * Math.cos(a)) + y, 0); } });

  // ---------------------------------------------------------------- hintere Reling (rosa, mit Kanonen) + Taue
  const sr = ort.schicht(10, 0.97), mr = sr.maler({ kontur: 3.5 });
  mr.rechteck(X0, DR, X1 - X0, RT - DR - 32, PINK, { kontur: 0 });                                         // Innenwand des Schanzkleids
  for (let x = X0; x < X1; x += 130) { mr.rechteck(x, DR, 130, RT - DR - 32, PINK, { kontur: 3, schatten: 6, schraffur: false }); mr.linie([[x + 8, DR + 30], [x + 8, RT - 60]], 2.2, PINKD); }
  mr.flach(R(X0, DR, X1, DR + 40), PINKD, { alpha: 0.55 }); mr.linie([[X0, DR], [X1, DR]], 5, 0x15121a);
  mr.rechteck(X0, RT - 32, X1 - X0, 30, 0xf6ece0, { kontur: 3.5, schatten: 4, schraffur: false });         // weißer Handlauf
  for (let x = X0 + 40; x < X1; x += 260) { for (const dx of [0, 60]) mr.rechteck(x + dx, RT - 32, 22, 70, 0xf6ece0, { kontur: 3, schatten: 3, schraffur: false }); }
  // Kanonenluken + Kanonen (von vorn: Mündung)
  for (const x of [330, 760, 1220, 1740, 120]) {
    mr.rechteck(x - 62, DR + 40, 124, 96, 0x4a2a30, { kontur: 3.5 }); mr.rechteck(x - 62, DR + 40, 124, 96, PINKD, { kontur: 0, alpha: 0.0 });
    mr.kreis(x, DR + 94, 40, 0x2e2a30, { kontur: 3.5, n: 20 }); mr.kreis(x, DR + 94, 26, 0x15121a, { kontur: 0, n: 16 }); mr.flach(ellipse(x - 12, DR + 108, 8, 5, 0.3, 8), 0x6a6670);
    mr.rechteck(x - 78, DR + 22, 156, 20, HOLZ, { kontur: 3 });
    for (const sx of [-1, 1]) { mr.kreis(x + sx * 56, DR + 4, 26, 0x3a2e28, { kontur: 3.5, n: 14 }); mr.kreis(x + sx * 56, DR + 4, 9, 0xb8b0a0, { kontur: 2, n: 10 }); }   // Lafetten-Räder
  }
  // Wanten, Taue am Großmast
  const MX = 700, MXF = 1760;
  const mw = sr.maler({ kontur: 2.5 });
  for (const [mx, hs, dx0] of [[MX, 1400, [-330, -210, 250, 380]], [MXF, 1050, [-240, -140, 180, 300]]]) for (const dx of dx0) {
    mw.linie([[mx + dx, RT + 36], [mx, hs]], 4, 0x15121a); mw.linie([[mx + dx, RT + 36], [mx, hs]], 2.2, 0xc8b078);
    for (let j = 1; j < 9; j++) { const u = j / 9.5, px = mx + dx * (1 - u), py = RT + 36 + (hs - RT - 36) * u, w = Math.abs(dx) * 0.2 * (1 - u) + 6; mw.linie([[px - w, py], [px + w * (dx < 0 ? 1 : -1) * 0.0 + w, py]], 3, 0xb89868); }
  }

  // ---------------------------------------------------------------- Masten, Segel, Flaggen (vor der Reling)
  const sa = ort.schicht(14, 1), ma = sa.maler({ kontur: 4 });
  const mast = (mx, hm, wd) => { ma.teil([[mx - wd, DR - 20], [mx + wd, DR - 20], [mx + wd * 0.7, hm], [mx - wd * 0.7, hm]], 0xa8784c, { kontur: 4.5, schatten: 9, schraffur: 28, glatt: 0 }); for (let i = 0; i < 6; i++) ma.linie([[mx - wd * 0.3 + i * 3, DR + i * 150], [mx - wd * 0.3 + i * 3, DR + i * 150 + 90]], 2.4, dunkler(0xa8784c, 0.4)); for (const y of [DR + 60, DR + 260]) ma.rechteck(mx - wd - 6, y, wd * 2 + 12, 22, 0x4a4e58, { kontur: 3 }); };
  mast(MX, 2330, 24); mast(MXF, 1700, 16);
  const segelFeld = (mx, y0, y1, br, dunst) => {
    ma.wiege((x, y) => { const v = (y - y0) / (y1 - y0), u = (x - mx) / br; return [18 * v * (1 - u * u * 0.4), 8 * v, u * 1.1 + y * 0.002, 1.1]; });
    ma.teil([[mx - br, y1], [mx + br, y1], [mx + br + 16, y0 + 14], [mx + br * 0.5, y0 - 16], [mx - br * 0.5, y0 - 16], [mx - br - 16, y0 + 14]], SEGEL, { kontur: 4, schatten: 14, schraffur: 40, schattenFarbe: 0xd4c0b4 });
    for (const u of [-0.55, -0.12, 0.3, 0.68]) ma.linie([[mx + u * br, y1 - 6], [mx + u * br + 8, y0 + 8]], 2.6, 0xddc8bc);
    ma.teil([[mx - br * 0.5, y0 + (y1 - y0) * 0.5], [mx - br * 0.3, y0 + (y1 - y0) * 0.5], [mx - br * 0.3, y0 + (y1 - y0) * 0.62], [mx - br * 0.5, y0 + (y1 - y0) * 0.62]], 0xd8a8a8, { kontur: 2 });   // Flicken
    ma.wiege(null);
    ma.rechteck(mx - br - 26, y1 - 10, br * 2 + 52, 22, HOLZ, { kontur: 3.5 }); ma.rechteck(mx - br * 0.5 - 20, y0 - 14, br + 40, 20, HOLZ, { kontur: 3.5 });
  };
  segelFeld(MX, 1320, 2150, 430); segelFeld(MXF, 1020, 1560, 290);
  // Totenkopf-Zeichen aufs Großsegel (frei erfunden: Schädel mit großer rosa Schleife)
  ma.wiege((x, y) => { const v = (y - 1320) / 830, u = (x - MX) / 430; return [18 * v * (1 - u * u * 0.4), 8 * v, u * 1.1 + y * 0.002, 1.1]; });
  const cx = MX, cy = 1720, g = 3.2;
  ma.flach(ellipse(cx, cy + 6 * g, 38 * g, 40 * g, 0, 24), 0x15121a); ma.flach([[cx - 20 * g, cy - 18 * g], [cx + 20 * g, cy - 18 * g], [cx + 16 * g, cy - 44 * g], [cx - 16 * g, cy - 44 * g]], 0x15121a);
  ma.flach(ellipse(cx, cy + 12 * g, 31 * g, 33 * g, 0, 22), 0xf6f0e4); ma.flach([[cx - 16 * g, cy - 12 * g], [cx + 16 * g, cy - 12 * g], [cx + 12 * g, cy - 34 * g], [cx - 12 * g, cy - 34 * g]], 0xf6f0e4);
  for (const dx of [-12, 12]) { ma.flach(ellipse(cx + dx * g, cy + 14 * g, 9 * g, 11 * g, 0, 10), 0x15121a); for (const [a, c] of [[-0.7, 0], [-0.3, 1], [0.3, 1], [0.7, 0]]) ma.linie([[cx + dx * g + a * 6 * g, cy + 22 * g], [cx + dx * g + a * 10 * g + (a > 0 ? 3 : -3), cy + 26 * g + c * 2]], 2.2, 0x15121a); }
  for (const dx of [-5, 0, 5]) ma.linie([[cx + dx * g, cy - 2 * g], [cx + dx * g, cy - 8 * g]], 3, 0x15121a);
  for (const dx of [-14, -7, 0, 7, 14]) ma.linie([[cx + dx * g, cy - 28 * g], [cx + dx * g, cy - 20 * g]], 2.2, 0x15121a);
  ma.teil([[cx + 22 * g, cy + 34 * g], [cx + 52 * g, cy + 50 * g], [cx + 52 * g, cy + 18 * g]], 0xe87aa0, { kontur: 3 }); ma.teil([[cx + 22 * g, cy + 34 * g], [cx - 8 * g, cy + 50 * g], [cx - 8 * g, cy + 18 * g]], 0xe87aa0, { kontur: 3 }); ma.kreis(cx + 22 * g, cy + 34 * g, 6 * g, 0xc85a82, { kontur: 3, n: 10 });
  ma.wiege(null);
  // Flaggen: große schwarze am Großmast, kleiner Wimpel am Fockmast
  const fl = ma.wFn; ma.wiege(null);
  const fw = fahne(ma, MX + 26, 2330, 300, 170, 0x1c1820, { kontur: 4, amp: 22, freq: 3.2 }); ma.wiege(fw);
  const fx = MX + 26 + 300 * 0.46, fy = 2330 - 85, gg = 1.5;
  ma.flach(ellipse(fx, fy + 4 * gg, 22 * gg, 24 * gg, 0, 18), 0xf6f0e4); ma.flach([[fx - 12 * gg, fy - 8 * gg], [fx + 12 * gg, fy - 8 * gg], [fx + 8 * gg, fy - 24 * gg], [fx - 8 * gg, fy - 24 * gg]], 0xf6f0e4);
  for (const dx of [-8, 8]) ma.flach(ellipse(fx + dx * gg, fy + 6 * gg, 6 * gg, 7 * gg, 0, 8), 0x1c1820);
  ma.teil([[fx + 20 * gg, fy - 22 * gg], [fx + 42 * gg, fy - 10 * gg], [fx + 38 * gg, fy - 34 * gg]], 0xe87aa0, { kontur: 2.4 });
  ma.wiege(null);
  fahne(ma, MXF + 18, 1700, 130, 70, 0xe87aa0, { kontur: 3, amp: 12, freq: 4 });
  ma.wiege(null);

  // ---------------------------------------------------------------- Deck (Planken) – liegt unter den Figuren
  const sd = ort.schicht(12, 1), md = sd.maler({ kontur: 4 });
  md.rechteck(X0, -1400, X1 - X0, DR + 1400, 0xc8a074, { kontur: 0 });
  planken(md, X0, -600, X1, DR, 0xc29a6c, { kontur: 0, bh: 62, seed: 5, kontrast: 0.28, linie: 3.4 });
  md.flach(R(X0, DR - 64, X1, DR), 0x7a5a3a, { alpha: 0.28 }); md.flach(R(X0, DR - 150, X1, DR - 64), 0x7a5a3a, { alpha: 0.18, art: 2 });
  md.linie([[X0, DR], [X1, DR]], 5, 0x15121a);
  // Fußleiste unten rosa, Schiffsmitte: Mastfuß, Luke mit Gitter, Seile, Tau-Rollen, Eimer
  const mp = ort.schicht(22, 1), mq = mp.maler({ kontur: 3.5 });
  mq.teil([[MX - 70, 392], [MX + 70, 392], [MX + 56, 470], [MX - 56, 470]], HOLZD, { kontur: 3.5, schatten: 8, schraffur: false });        // Mastfuß
  for (const y of [412, 440]) mq.linie([[MX - 60, y], [MX + 60, y]], 6, 0xc8b078);
  mq.rechteck(1020, 330, 240, 110, HOLZD, { kontur: 3.5, schatten: 8, schraffur: false });                                                       // Lukendeckel
  for (let i = 1; i < 7; i++) mq.linie([[1020 + i * 34, 336], [1020 + i * 34, 434]], 5, 0x3a2e28);
  for (let j = 1; j < 4; j++) mq.linie([[1026, 330 + j * 27], [1254, 330 + j * 27]], 4, 0x3a2e28);
  mq.rechteck(1010, 322, 260, 14, HOLZ, { kontur: 3 });
  poller(mq, 120, 380, 70); poller(mq, 1960, 380, 70);
  for (const [x, y, r] of [[560, 280, 60], [470, 262, 44]]) { for (let k = 0; k < 4; k++) mq.teil(ellipse(x, y + k * 11, r, r * 0.5, 0, 22), 0xc8b078, { kontur: 3, schatten: 0 }); mq.flach(ellipse(x, y + 33, r * 0.4, r * 0.2, 0, 12), 0x15121a); }      // Tauring
  fass(mq, 1780, 360, 110, 150, { kontur: 3.5, holz: 0xa4704a }); kiste(mq, 1930, 350, 130, 110, { kontur: 3.5, holz: 0xb8885a }); kiste(mq, 1930, 458, 100, 90, { kontur: 3.5, holz: 0xa4784a });
  fass(mq, -250, 360, 120, 160, { kontur: 3.5, holz: 0x9a6a46 }); fass(mq, -130, 345, 100, 130, { kontur: 3.5, holz: 0xb08050 }); kiste(mq, -400, 350, 140, 120, { kontur: 3.5, holz: 0xa4784a });
  // Steuerrad (rechts hinten)
  const SX = 1650;
  mq.teil([[SX - 40, 340], [SX + 40, 340], [SX + 30, 600], [SX - 30, 600]], HOLZD, { kontur: 3.5, schatten: 8, schraffur: false });
  const ksr = mp.knoten(); ksr.position.set(SX, 700, 0); const msr = mp.maler({ eltern: ksr, kontur: 3.5 });
  msr.kreis(0, 0, 130, HOLZ, { kontur: 3.5, n: 28 }); msr.kreis(0, 0, 104, 0xc8a074, { kontur: 3.5, n: 28 });
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; msr.linie([[Math.cos(a) * 16, Math.sin(a) * 16], [Math.cos(a) * 180, Math.sin(a) * 180]], 14, 0x15121a); msr.linie([[Math.cos(a) * 16, Math.sin(a) * 16], [Math.cos(a) * 180, Math.sin(a) * 180]], 8, HOLZ); msr.kreis(Math.cos(a) * 182, Math.sin(a) * 182, 12, HOLZD, { kontur: 2.5, n: 8 }); }
  msr.kreis(0, 0, 28, 0xe8c45a, { kontur: 3.5, n: 14 });
  ort.jeBild((t) => { ksr.rotation.z = Math.sin(t * 0.5) * 0.35; });
  // Hängende Seile + Eimer am Mast schwingen
  const kz = mp.knoten(); kz.position.set(MX + 80, 1160, 0); const mzs = mp.maler({ eltern: kz, kontur: 0 });
  mzs.linie([[0, 0], [4, -90], [-2, -180], [3, -250]], 8, 0x15121a); mzs.linie([[0, 0], [4, -90], [-2, -180], [3, -250]], 4.6, 0xc8b078); mzs.teil([[-26, -250], [26, -250], [20, -300], [-20, -300]], 0x8a8e96, { kontur: 3 });
  ort.jeBild((t) => { kz.rotation.z = Math.sin(t * 1.1) * 0.06; });
  // Piraten im Hintergrund (klein, arbeiten – schauen zu)
  const kru = [[-120, 520, 'fegen', 0xe87aa0], [260, 520, 'hammer', 0x2a2830], [900, 520, 'spaehen', 0xf2e6d8], [1480, 520, 'tragen', 0x4a4a56], [1900, 520, 'zechen', 0xe87aa0]];
  for (const [x, y, tun, hemd] of kru) mann(ort, mp, x, y - 60, 118, { tun, hemd, hose: 0x2a2830, haar: 0x15121a, phase: x * 0.003, hut: tun === 'spaehen' ? 0x2a2830 : undefined, last: tun === 'tragen' ? 'fass' : undefined, weg: 240, tempo: 0.6, haut: 0xe8b48a });
  // Gischt-Spritzer über der Reling
  for (let i = 0; i < 4; i++) {
    const m = sr.maler({ kontur: 2 }); m.teil(ellipse(0, 0, 18, 14, 0, 10), 0xffffff, { kontur: 2 });
    const x0 = 100 + i * 520 + rz() * 200, per = 3.1 + i * 0.7, ph = i * 1.3;
    ort.jeBild((t) => { const u = mod(t / per + ph, 1), a = Math.sin(Math.PI * Math.min(1, u * 1.3)); m.mesh.position.set(x0 + u * 30, RT + 20 + Math.sin(Math.PI * u) * 110, 0); m.mesh.scale.setScalar(Math.max(0.01, a * (1.1 - u * 0.4))); });
  }
  // dunkle Vordergrund-Kanten (Tiefe)
  const sv = ort.schicht(84, 1.1), mv = sv.maler({ kontur: 3.5, ohneTon: true });
  mv.teil([[X0, -400], [-560, -400], [-600, 120], [X0, 160]], 0x6a4a34, { kontur: 3.5 }); mv.teil([[2300, -400], [X1, -400], [X1, 140], [2340, 100]], 0x6a4a34, { kontur: 3.5 });
  return ort.fertig({ mitte: [540, 400], mast: [MX, 400], reling: [540, RT], fass: [330, 430], steuer: [SX, 400], horizont: [540, HY], marineschiff: [opt.marineX ?? 850, HY + 4], flagge: [MX + 26, 2330], kanone: [1220, DR + 94], kiste: [1930, 350], luke: [1140, 380], marine_fern: [1500, HY + 60] });
}
