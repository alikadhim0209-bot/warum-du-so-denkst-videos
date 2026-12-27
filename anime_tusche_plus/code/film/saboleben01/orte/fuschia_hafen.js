// fuschia_hafen.js – Hafen und Dorf Fuschia (East Blue) für ruffyleben01: weite Bucht, Strand mit Brandung (links), Holzsteg mit Pfählen und Wasser davor
// (Mitte), Dorfplatz mit Kneipe „Partys Bar“, Giebelhäusern, Brunnen, Fässern (rechts), dahinter der Hügel mit drei Windmühlen und Dorf.
// boden = 400 (Sand, Steg, Platz). Gleicher Ort in A/B/C/D/P: immer dieselbe Datei; nur Tageszeit ändert sich.
// opt.zeit: 'tag' (Mittag, Standard) | 'morgen' | 'abend' (Laternen an).   opt.schiff: true = Red Force liegt am Steg (Außenansicht, siehe o1_schiff.js)
// opt.brandung: false = keine laufende Brandungswelle am Strand.   opt.leute: false = ohne Hintergrund-Leute.
// Anker: strand [-200,400], steg [1100,400], steg_ende [1440,400], stegkante [1100,335] (Vorderkante, dahinter Wasser), poller [1380,400], platz [1850,400],
//   kneipe_tuer [2010,400], kneipe [1990,400], brunnen [1620,400], pfad [1500,400], hafen [1250,420], brandung [-200,360], horizont [540,1050], hut_stelle [1210,400] (Hut-Übergabe B07, immer dieselbe Stelle am Steg),
//   schiff_bug / schiff_deck (nur mit opt.schiff), wasser_vorn [1100, 200] (Wasserfläche vor der Stegkante für Platsch/Unterwasser).
// Bewegung: drei Windmühlen drehen, Wellen wogen/wandern, Brandung läuft auf den Strand, Segelboot fährt, Ruderboot und Fischerboot schaukeln an den Pollern,
//   Rauch aus Kaminen, Wäsche weht, Wolken, Möwen, Laternen pendeln, Fischer tragen Netz über den Steg, Fischer angelt, Wirtin hängt Wäsche auf, Kinder rennen, Männer trinken, Hund wedelt.
import { Ort, himmel, wolkenZug, voegel, wellen, huegel, grasKante, bueschel, baum, rauch, treiben, stein, fass, kiste, fahne, schrift, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { mann, giebelhaus, muehle, segelboot, planken, seil, poller, mod, sm } from './o1_teile.js';
import { zeichen } from '../motor/markenzeichen2d.js';
import { redForceRumpf } from './o1_schiff.js';

const ZEITEN = {
  tag: { himmel: [0xe2f1f4, 0xc8e6f2, 0xaedaf0, 0x96caea, 0x80bae2], meer: 0x5fa8d2, du: 0xd2e4ee, licht: 0xf4eeda, sonne: [200, 1760, 76, 0xfffbe6], ton: null, wolke: 0xffffff, ws: undefined, sand: 0xeed9a4, sandD: 0xdcc690, gras: 0x8cc47c },
  morgen: { himmel: [0xfde8c8, 0xf7dcc4, 0xe0dcdc, 0xbcd6ea, 0x98c4e6], meer: 0x6cb2d6, du: 0xe8dcd0, licht: 0xfff0d0, sonne: [1700, 1180, 90, 0xfff0c8], ton: [0xf6d2a8, 0.1], wolke: 0xfff0e0, ws: 0xe8b8a8, sand: 0xf0d8a8, sandD: 0xdcc08a, gras: 0x86bc74 },
  abend: { himmel: [0xfde2a8, 0xf9c08e, 0xef9f88, 0xcc8ea4, 0x9d84b4], meer: 0xe8a48a, du: 0xf2b494, licht: 0xffdc78, sonne: [300, 1250, 120, 0xfff0c4], ton: [0xe87a4c, 0.2], wolke: 0xffe6d2, ws: 0xe6a298, sand: 0xf0cc98, sandD: 0xdeb888, gras: 0x86b468 },
};

export function baue(b, opt = {}) {
  const Z = ZEITEN[opt.zeit] ?? ZEITEN.tag, abend = opt.zeit === 'abend', leute = opt.leute !== false;
  const ort = new Ort(b, { breite: 3500, hoehe: 2700, boden: 400, ton: Z.ton });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, DU = Z.du, rz = zufall(41), HY = 1050, BO = 400;
  const licht = Z.licht;
  // ---------------------------------------------------------------- Himmel, Wolken, Vögel
  const s0 = ort.schicht(0, 0.08), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 200, X1 + 200, 900, 2700, Z.himmel);
  const so = Z.sonne;
  m0.flach(ellipse(so[0], so[1], so[2] * 1.9, so[2] * 1.9, 0, 40), 0xffffff, { alpha: 0.16 }); m0.flach(ellipse(so[0], so[1], so[2], so[2], 0, 40), so[3]);
  wolkenZug(ort, ort.schicht(3, 0.14), [
    { x: -900, y: 1950, b: 460, h: 110, v: 13, seed: 2 }, { x: -200, y: 1640, b: 540, h: 130, v: 17, seed: 5 }, { x: 600, y: 2060, b: 400, h: 100, v: 11, seed: 7 },
    { x: 1000, y: 1480, b: 320, h: 72, v: 21, seed: 9 }, { x: 1700, y: 1730, b: 460, h: 112, v: 19, seed: 13 }, { x: 2200, y: 1980, b: 400, h: 92, v: 15, seed: 3 }, { x: -600, y: 1380, b: 300, h: 66, v: 24, seed: 8 },
  ], { farbe: Z.wolke, schattenFarbe: Z.ws, kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.22), { n: 7, y0: 1380, y1: 1900, groesse: 26, v: 62, kontur: 2, seed: 12 });
  // ---------------------------------------------------------------- weites Meer mit Insel, Segelboot, Horizontglitzern
  const s2 = ort.schicht(10, 0.3), m2 = s2.maler({ kontur: 2.5, dunst: [DU, 0.4] });
  m2.rechteck(X0, 380, X1 - X0, HY - 380, Z.meer, {});
  m2.wiege((x) => [14, 0, x * 0.03, 1.6]);
  for (let i = 0; i < 110; i++) { const x = X0 + rz() * (X1 - X0), y = 500 + rz() * (HY - 560), w = 20 + rz() * 80; m2.linie([[x, y], [x + w, y]], 3, i % 3 ? 0xffffff : dunkler(Z.meer, 0.18)); }
  m2.wiege(null);
  if (abend || opt.zeit === 'morgen') { const sx = so[0]; for (let i = 0; i < 20; i++) { const y = HY - 12 - i * 18, w = 130 * (0.5 + rz()) * (1 + i * 0.06); m2.linie([[sx - w / 2 + (rz() - 0.5) * 50, y], [sx + w / 2 + (rz() - 0.5) * 50, y]], 4 + i * 0.3, 0xfff0c4); } }
  const insel = s2.maler({ kontur: 2.5, dunst: [DU, 0.5] });
  insel.teil([[-380, HY - 4], [-300, HY + 60], [-180, HY + 94], [-40, HY + 44], [60, HY - 4]], 0x7aa88a, { kontur: 2.5 });
  insel.teil([[1900, HY - 4], [1980, HY + 40], [2100, HY + 70], [2260, HY + 34], [2330, HY - 4]], 0x7aa88a, { kontur: 2.5 });
  const sb = segelboot(s2, { groesse: 1, dunst: [DU, 0.35] }), sb2 = segelboot(s2, { groesse: 0.7, dunst: [DU, 0.45], rumpf: 0x6a5a4a, segel: 0xf0e6d0 });
  ort.jeBild((t) => {
    sb.position.set(X0 + 500 + ((t * 8) % 2400), HY - 40 + Math.sin(t * 1.3) * 2.5, 0); sb.rotation.z = Math.sin(t * 1.3) * 0.04;
    sb2.position.set(X1 - 300 - ((t * 5 + 600) % 2600), HY - 24 + Math.sin(t * 1.1 + 1) * 2, 0); sb2.rotation.z = Math.sin(t * 1.1 + 1) * 0.04; sb2.scale.x = -1;
  });
  // ---------------------------------------------------------------- Hügel mit Dorf und drei Windmühlen
  const s3 = ort.schicht(14, 0.55), m3 = s3.maler({ kontur: 3, dunst: [DU, 0.14] });
  const hf = (x) => 600 + 340 * Math.exp(-(((x - 1450) / 640) ** 2)) + 180 * Math.exp(-(((x + 500) / 520) ** 2)) + 22 * Math.sin(x * 0.007);
  huegel(m3, hf, X0 + 400, X1, 280, Z.gras);
  for (let i = 0; i < 22; i++) { const x = 800 + i * 70 + rz() * 40; if (hf(x) > 640) bueschel(m3, x, hf(x) - 40 - rz() * 120, 24, mische(Z.gras, 0x2a6a3a, 0.25), { n: 3, kontur: 1.6 }); }
  m3.linie([[900, hf(900) - 30], [1100, hf(1100) - 60], [1300, hf(1300) - 40], [1560, hf(1560) - 90], [1820, hf(1820) - 60]], 16, mische(Z.sand, 0x8a6a4a, 0.3));     // Weg
  const ha = (x, bb, hh, o) => { m3.flach(ellipse(x, hf(x) - 6, bb * 0.8, 12, 0, 22), mische(Z.gras, 0x3a7a46, 0.2)); return giebelhaus(m3, x, hf(x) - 8, bb, hh, { kontur: 2.6, licht, ...o }); };
  const h1 = ha(1180, 190, 100, { tuer: 0.3, fenster: [-0.55], dach: 0x9a4a3a, dachH: 100 }), h2 = ha(1560, 230, 118, { tuer: -0.3, fenster: [0.55], dach: 0xb4553f, dachH: 120, blumen: 0xe8587a });
  const h3 = ha(1900, 200, 105, { tuer: 0.2, fenster: [-0.6], dach: 0x8a6e5c, dachH: 105 });
  ha(2180, 180, 96, { tuer: -0.1, fenster: [0.6], dach: 0xa8503e, dachH: 96 });
  ha(760, 200, 100, { tuer: 0.1, fenster: [-0.6], dach: 0x8a5a48, dachH: 100 });
  ha(-600, 220, 110, { tuer: 0.2, fenster: [-0.55], dach: 0xb4553f, dachH: 110 });
  baum(m3, 1040, hf(1040) - 6, 250, 0x6fae6a, { seed: 4, kontur: 3 }); baum(m3, 2060, hf(2060) - 6, 270, 0x74aa66, { seed: 7, kontur: 3 }); baum(m3, 640, hf(640) - 6, 230, 0x6aa862, { seed: 9, kontur: 3 });
  // drei Windmühlen
  muehle(ort, s3, 880, hf(880) - 4, 270, { tempo: 0.42, phase: 0.3, dunst: [DU, 0.12] });
  muehle(ort, s3, 1380, hf(1380) - 4, 330, { tempo: 0.33, phase: 1.7, dunst: [DU, 0.1] });
  muehle(ort, s3, 2020, hf(2020) - 4, 290, { tempo: 0.38, phase: 2.9, dunst: [DU, 0.12] });
  muehle(ort, s3, -380, hf(-380) - 4, 240, { tempo: 0.36, phase: 0.9, dunst: [DU, 0.2] });
  for (const h of [h1, h2, h3]) if (h.kamin) rauch(ort, s3, h.kamin[0], h.kamin[1], { groesse: 0.55, hoehe: 230, drift: 45, dauer: 7, n: 5, dunst: [DU, 0.14] });
  // Wäscheleine zwischen zwei Häusern (weht)
  { const w = s3.maler({ kontur: 2 }); w.linie([[1240, hf(1240) + 120], [1460, hf(1460) + 126]], 3, 0x3a2e28);
    w.wiege((x, y) => [8, 0, x * 0.05, 2.2]); const farben = [0xffffff, 0x8ab0d8, 0xf0e0a0, 0xe8808a, 0xffffff];
    farben.forEach((c, i) => { const x = 1262 + i * 40; w.teil([[x, hf(x) + 118], [x + 30, hf(x) + 119], [x + 28, hf(x) + 72], [x + 2, hf(x) + 72]], c, { kontur: 2 }); }); w.wiege(null); }
  // kleine Leute auf dem Hügelweg (fern)
  if (leute) {
    mann(ort, s3, 1120, hf(1120) - 56, 62, { tun: 'gehen', weg: 220, tempo: 0.9, hemd: 0xd8a85a, dunst: [DU, 0.12] });
    mann(ort, s3, 1700, hf(1700) - 80, 60, { tun: 'tragen', last: 'sack', weg: 200, tempo: 0.8, phase: 2, hemd: 0x9ab0c8, dunst: [DU, 0.12] });
    mann(ort, s3, 1300, hf(1300) - 40, 56, { tun: 'gehen', weg: 120, tempo: 0.6, phase: 1, hemd: 0xc8584a, hut: 0xd8c070, dunst: [DU, 0.12] });
  }
  // ---------------------------------------------------------------- nahe Wellenbänder (hinter Strand, Steg und Platz)
  const w1 = ort.schicht(22, 0.7); wellen(w1.maler({ kontur: 3, dunst: [DU, 0.06] }), X0, X1, 560, mische(Z.meer, 0x2a6a9a, 0.15), { amp: 18, len: 240, yU: 330, schaum: 0xffffff, versatz: 60, freq: 1.2, phase: 1, seed: 3 });
  // ---------------------------------------------------------------- Boden: Sand links, Steg, Platz rechts
  const s5 = ort.schicht(30, 1), m5 = s5.maler({ kontur: 4 });
  const SX0 = 700, SX1 = 1500;                                           // Steg-Bereich
  const gf = (x) => 452 + 14 * Math.sin(x * 0.006 + 1);
  // Sand (Strand): links bis zum Steg
  huegel(m5, gf, X0, SX0 + 60, -500, Z.sand, { kontur: 3.5, schritt: 30 });
  m5.flach([[X0, gf(X0) - 40], [SX0 + 60, gf(SX0 + 60) - 40], [SX0 + 60, gf(SX0 + 60) - 14], [X0, gf(X0) - 14]], Z.sandD, { art: 2 });
  for (let i = 0; i < 70; i++) { const x = X0 + rz() * (SX0 - X0), y = -220 + rz() * 560; m5.linie([[x, y], [x + 14 + rz() * 30, y + 2]], 3, mische(Z.sand, 0x9a8048, 0.3)); }
  for (const [x, y, w] of [[-840, 300, 60], [-420, 250, 46], [240, 330, 80], [520, 260, 56], [-1000, 340, 50]]) stein(m5, x, y, w, w * 0.6, 0x9a968c, { kontur: 2.5 });
  for (const [x, y] of [[-700, 420], [-90, 410], [380, 440]]) for (let i = 0; i < 3; i++) m5.kreis(x + i * 26, y - i * 5, 9, 0xe8c8b8, { kontur: 1.6, n: 8 });   // Muscheln
  grasKante(m5, (x) => 452 + 20 * Math.sin(x * 0.006), SX0 - 700, SX0 + 10, Z.gras, { h: 34, schritt: 18, tief: 8, kontur: 2 });
  // Platz (Stampflehm mit Pfad) rechts vom Steg
  m5.teil([[SX1 - 20, -500], [SX1 - 20, 470], [X1, 470], [X1, -500]], mische(Z.sand, 0xb08a5a, 0.45), { kontur: 3.5, schatten: 10, schraffur: false });
  for (let i = 0; i < 60; i++) { const x = SX1 + rz() * (X1 - SX1), y = -220 + rz() * 640; m5.linie([[x, y], [x + 16 + rz() * 40, y + 2]], 3, mische(Z.sand, 0x6a4a2a, 0.4)); }
  for (let i = 0; i < 26; i++) { const x = SX1 + 40 + rz() * (X1 - SX1 - 60), y = -100 + rz() * 520; stein(m5, x, y, 22 + rz() * 20, 14 + rz() * 10, 0x9a968c, { kontur: 2 }); }
  m5.linie([[SX1 - 20, 424], [SX1 + 140, 410], [SX1 + 420, 372], [1990, 410]], 90, mische(Z.sand, 0x8a6a4a, 0.28));   // festgetretener Pfad zur Kneipe
  m5.linie([[SX1 - 20, 424], [SX1 + 140, 410], [SX1 + 420, 372], [1990, 410]], 90, mische(Z.sand, 0x8a6a4a, 0.28), { art: 2 });
  // Hintere Häuserreihe am Platz
  const sh = ort.schicht(28, 1), mh = sh.maler({ kontur: 4 });
  const kneipe = giebelhaus(mh, 1990, 456, 640, 330, { wand: 0xe0c898, holz: 0x6a4a30, dach: 0x8a4a3a, dachH: 210, tuer: 0.1, fenster: [-0.68, 0.7], licht: abend ? 0xffd890 : 0x8ccbe8, laden: 0x3f7a5a, fachwerk: true, kamin: true, kontur: 4 });
  // Schild „PARTYS BAR“ am Giebel und Ausleger-Schild an der Tür
  mh.rechteck(1990 - 200, 456 + 330 + 40, 400, 78, 0x5a3c22, { kontur: 4 });
  schrift(mh, 'PARTYS BAR', 1990, 456 + 330 + 55, 46, 0xf2d27a, { w: 7 });
  for (const sx of [-1, 1]) mh.linie([[1990 + sx * 150, 456 + 330 + 40], [1990 + sx * 150, 456 + 330 + 12]], 5, 0x3a2e28);
  const kl = sh.knoten(); kl.position.set(2210, 456 + 250, 0);                                           // Ausleger mit Flaschenschild (pendelt)
  mh.linie([[2170, 456 + 252], [2216, 456 + 252]], 8, 0x3a2e28);
  { const ms = sh.maler({ kontur: 3, eltern: kl }); ms.linie([[0, 0], [0, -24]], 3, 0x3a2e28); ms.teil([[-34, -24], [34, -24], [34, -104], [-34, -104]], 0x3f8a5a, { kontur: 3, schatten: 3, schraffur: false });
    ms.teil([[-8, -40], [8, -40], [8, -60], [4, -70], [4, -90], [-4, -90], [-4, -70], [-8, -60]], 0xf4f1ea, { kontur: 2 }); }
  ort.jeBild((t) => { kl.rotation.z = Math.sin(t * 1.3) * 0.07; });
  // zwei Nachbarhäuser
  giebelhaus(mh, 1480 + 280, 470, 250, 190, { wand: 0xf0e0c0, dach: 0x6f8490, dachH: 120, tuer: -0.3, fenster: [0.55], blumen: 0xe8587a, licht, kontur: 4 });
  giebelhaus(mh, 2420, 470, 260, 210, { wand: 0xe6d6b0, dach: 0xa8503e, dachH: 130, tuer: 0.3, fenster: [-0.55], laden: 0x9a4a48, licht, kontur: 4 });
  giebelhaus(mh, -140, 440, 300, 220, { wand: 0xeee0c0, dach: 0x8a5a48, dachH: 140, tuer: -0.1, fenster: [-0.62, 0.62], laden: 0x3f6a8a, licht, kontur: 4 });   // Haus am Strand (links)
  // Laternen an der Kneipe (abends an: warmes Glühen, dezent)
  const lat = [];
  for (const x of [1700, 2280]) { const k = sh.knoten(); k.position.set(x, 456 + 230, 0); const m = sh.maler({ eltern: k, kontur: 3 }); m.linie([[0, 0], [0, -34]], 3, 0x2a2a32); m.teil([[-14, -34], [14, -34], [17, -80], [-17, -80]], 0xe8b84a, { kontur: 3 }); if (abend) m.flach(ellipse(0, -58, 52, 52, 0, 20), 0xffe6a0, { alpha: 0.22 }); lat.push([k, x]); }
  ort.jeBild((t) => { lat.forEach(([k, x], i) => { k.rotation.z = Math.sin(t * 1.2 + x * 0.01) * 0.05; }); });
  // Brunnen auf dem Platz
  { const bx = 1620, by = 470, bm = sh.maler({ kontur: 3.5 });
    bm.teil([[bx - 70, by], [bx + 70, by], [bx + 62, by + 70], [bx - 62, by + 70]], 0x9a968c, { kontur: 3.5, schatten: 5, schraffur: false });
    for (let i = 0; i < 4; i++) bm.linie([[bx - 66 + i * 4, by + 18 * (i + 1) - 10], [bx + 66 - i * 4, by + 18 * (i + 1) - 10]], 1.6, 0x6e6a62);
    bm.teil(ellipse(bx, by + 70, 62, 12, 0, 18), 0x4f7c96, { kontur: 3 });
    for (const sx of [-1, 1]) bm.rechteck(bx + sx * 58 - 6, by + 70, 12, 120, 0x6a4a30, { kontur: 3 });
    bm.teil([[bx - 76, by + 188], [bx + 76, by + 188], [bx + 0, by + 250]], 0x8a4a3a, { kontur: 3.5, schatten: 4, schraffur: false });
    bm.linie([[bx, by + 188], [bx, by + 120]], 3, 0x3a2e28); bm.teil([[bx - 14, by + 120], [bx + 14, by + 120], [bx + 11, by + 94], [bx - 11, by + 94]], 0x8a8e96, { kontur: 2.5 }); }
  // ---------------------------------------------------------------- Steg (Holz auf Pfählen), Wasser davor
  const sw = ort.schicht(34, 1), mw = sw.maler({ kontur: 3.5 });
  const PY = 470, PF = 322;                                                                                // Oberfläche hinten / Vorderkante
  mw.rechteck(SX0 - 20, -600, SX1 - SX0 + 60, 940, mische(Z.meer, 0x2a6a9a, 0.25), { kontur: 0 });         // Wasser unter/vor dem Steg
  planken(mw, SX0, PF, SX1, PY, 0xb48a5a, { bh: 46, kontur: 3.5, seed: 5, linie: 3 });
  mw.rechteck(SX0, PF - 34, SX1 - SX0, 34, 0x7a5a38, { kontur: 3.5, schatten: 5, schraffur: false });       // Stirnbalken
  for (let x = SX0 + 40; x < SX1; x += 120) { mw.rechteck(x - 14, -140, 28, PF - 34 + 140, 0x6a4a30, { kontur: 3, schatten: 4, schraffur: false }); mw.linie([[x - 14, -40], [x + 14, -40 + 6]], 3, 0x3a2e28); }   // Pfähle im Wasser
  for (const x of [SX0 + 40, SX1 - 40]) for (let i = 0; i < 3; i++) mw.kreis(x - 18 + i * 18, PF - 150 + i * 4, 7, 0xe8e2d0, { kontur: 1.5, n: 8 });            // Muscheln/Seepocken an den Pfählen
  // Wellen vor dem Steg (Wasserlinie an den Pfählen)
  wellen(mw, SX0 - 20, SX1 + 40, 120, mische(Z.meer, 0x2a6a9a, 0.1), { amp: 10, len: 180, yU: -600, schaum: 0xffffff, kontur: 3, freq: 1.5, seed: 8 });
  // Algenstreifen auf Stegbalken, Pfählen
  for (let i = 0; i < 9; i++) { const x = SX0 + 60 + i * 80 + rz() * 20; mw.linie([[x, 120], [x - 4, 80], [x + 3, 50], [x - 2, 20]], 5, 0x4a7a4a); }
  // Geländer-Pfosten, Poller, Fässer, Kisten, Tau
  poller(mw, 1380, 440, 70); poller(mw, 800, 440, 70); poller(mw, 1100, 330, 60);
  seil(mw, [800, 478], [1380, 478], { durchhang: 14, w: 4 });
  fass(mw, 1010, 430, 70, 84, { kontur: 3 }); kiste(mw, 1160, 430, 76, 60, { kontur: 3 });
  { const pf = sw.maler({ kontur: 2.5 }); pf.linie([[1440, PY], [1440, PY + 140]], 8, 0x6a5040); fahne(pf, 1444, PY + 140, 80, 50, 0xf4f1e8, { kontur: 2.5, amp: 10 }); }
  // Hut-Stelle am Steg: Markierung ist nur ein Pfahl-Stumpf (immer dieselbe Stelle)
  mw.rechteck(1236, 430, 16, 58, 0x6a4a30, { kontur: 2.5 }); mw.rechteck(1230, 480, 28, 10, 0x4a3a30, { kontur: 2.5 });
  // Boote am Steg: Ruderboot (schaukelt) und Fischerboot
  const sbt = ort.schicht(32, 1), kb1 = sbt.knoten(), kb2 = sbt.knoten();
  { const mb = sbt.maler({ kontur: 3.5, eltern: kb1 });
    mb.teil([[-140, 20], [150, 20], [110, -30], [-100, -30]], 0x8a5f40, { glatt: 1, schatten: 6, schraffur: false }); mb.linie([[-130, 14], [140, 14]], 6, 0xe0c27a);
    mb.linie([[-60, 20], [-60, 60]], 5, 0x3a2e28); mb.linie([[-70, 62], [-110, 20]], 5, 0x3a2e28);
    mb.linie([[0, 24], [120, 70]], 6, 0xc8a870); mb.teil([[110, 72], [150, 62], [140, 80]], 0xc8a870, { kontur: 2 });
    kb1.position.set(930, 200, 0); kb2.position.set(1290, 110, 0);
    const mc = sbt.maler({ kontur: 3.5, eltern: kb2 });
    mc.teil([[-170, 30], [190, 30], [150, -34], [-130, -34]], 0x4a7a8a, { glatt: 1, schatten: 6, schraffur: false }); mc.linie([[-160, 24], [180, 24]], 7, 0xe8e0c8);
    mc.linie([[0, 30], [0, 190]], 8, 0x3a2e28); mc.teil([[10, 60], [10, 180], [110, 70]], 0xf0e6d0, { kontur: 3 }); mc.teil([[-8, 70], [-8, 170], [-90, 78]], 0xe8dcc0, { kontur: 3 });
    mc.linien([[[0, 190], [-150, 30]], [[0, 190], [170, 30]]], 3, 0x3a2e28); }
  ort.jeBild((t) => { kb1.rotation.z = Math.sin(t * 1.1) * 0.05; kb1.position.y = 200 + Math.sin(t * 1.3) * 5; kb2.rotation.z = Math.sin(t * 0.9 + 1) * 0.035; kb2.position.y = 110 + Math.sin(t * 1.1 + 1) * 4; });
  // ---------------------------------------------------------------- Brandung am Strand (läuft auf den Sand und zieht sich zurück)
  const brandung = ort.schicht(45, 1);
  const kbr = brandung.knoten();
  if (opt.brandung !== false) {
    const mbr = brandung.maler({ kontur: 3, eltern: kbr });
    const pts = [[X0, 420]]; for (let x = X0; x <= SX0 + 40; x += 24) pts.push([x, 0 + 14 * Math.sin(x * 0.02) + 8 * Math.sin(x * 0.047)]); pts.push([SX0 + 40, 420]);
    mbr.flach(pts, mische(Z.meer, 0xffffff, 0.12), { alpha: 0.5 });
    const schaum = []; for (let x = X0; x <= SX0 + 40; x += 24) schaum.push([x, 14 * Math.sin(x * 0.02) + 8 * Math.sin(x * 0.047) + 2]);
    mbr.linie(schaum, 7, 0xffffff);
    for (let i = 0; i < 40; i++) { const x = X0 + rz() * (SX0 - X0), y = 40 + rz() * 280; mbr.linie([[x, y], [x + 24 + rz() * 40, y]], 2.5, 0xffffff, { alpha: 0.7 }); }
    ort.jeBild((t) => { const u = 0.5 + 0.5 * Math.sin(t * 0.8); kbr.position.set(0, 330 + 120 * u * u * (3 - 2 * u) - 22, 0); });   // y 308 … 428
  }
  // Brandung hinten (am Horizont der Sandkante), Möwen am Strand
  wellen(s5.maler({ kontur: 3, dunst: [DU, 0.04] }), X0, SX0 + 100, 482, mische(Z.meer, 0xffffff, 0.15), { amp: 14, len: 200, yU: 440, schaum: 0xffffff, kontur: 3, seed: 3 });
  // ---------------------------------------------------------------- Dinge auf dem Platz/Strand (vor Hauswand, hinter Figuren)
  const sd = ort.schicht(40, 1), md = sd.maler({ kontur: 3.5 });
  fass(md, 1760, 390, 74, 90, { kontur: 3.5 }); fass(md, 1830, 386, 66, 82, { kontur: 3.5, holz: 0x8a6444 }); kiste(md, 1700, 396, 84, 62, { kontur: 3.5 });
  fass(md, 2160, 392, 76, 92, { kontur: 3.5 }); kiste(md, 2230, 394, 78, 58, { kontur: 3.5, holz: 0xa07848 });
  // Bank vor der Kneipe
  md.rechteck(1830, 392, 170, 16, 0x8a5f38, { kontur: 3 }); for (const sx of [-1, 1]) md.rechteck(1915 + sx * 66, 360, 14, 36, 0x6a4a30, { kontur: 3 });
  // Tisch mit Bechern vor der Kneipe
  md.teil([[2060, 424], [2240, 424], [2240, 412], [2060, 412]], 0xc8975c, { kontur: 3.5, schatten: 3, schraffur: false }); for (const sx of [2075, 2225]) md.rechteck(sx - 7, 372, 14, 42, 0x8a5f38, { kontur: 3 });
  for (const x of [2100, 2150, 2200]) md.teil([[x - 11, 424], [x + 11, 424], [x + 9, 460], [x - 9, 460]], 0xe0c27a, { kontur: 2.5 });
  // Umgedrehtes Boot am Strand, Netzgestell mit trocknendem Netz
  md.teil([[-860, 360], [-420, 360], [-480, 420], [-540, 452], [-760, 452], [-820, 420]], 0x7a5a42, { kontur: 3.5, schatten: 6, schraffur: 14, glatt: 1 });
  md.linie([[-840, 372], [-440, 372]], 6, 0xe0c27a); for (let i = 0; i < 6; i++) md.linie([[-800 + i * 70, 366], [-790 + i * 70, 440]], 2.4, 0x4a3a2e);
  { const nx = -250; for (const sx of [-1, 1]) md.linie([[nx + sx * 130, 380], [nx + sx * 130, 640]], 12, 0x6a4a30);
    md.linie([[nx - 130, 630], [nx + 130, 630]], 10, 0x6a4a30);
    const nm = sd.maler({ kontur: 1.5 }); nm.wiege((x, y) => [5, 0, x * 0.03, 1.4]);
    for (let i = 0; i <= 12; i++) nm.linie([[nx - 126 + i * 21, 626], [nx - 126 + i * 21, 520]], 2, 0x8a7a58);
    for (let j = 0; j <= 5; j++) nm.linie([[nx - 126, 626 - j * 20], [nx + 126, 626 - j * 20]], 2, 0x8a7a58);
    nm.flach(ellipse(nx - 60, 520, 8, 8, 0, 8), 0xe0c27a); nm.flach(ellipse(nx + 70, 528, 8, 8, 0, 8), 0xe0c27a); }
  // ---------------------------------------------------------------- Red Force am Steg (Außenansicht)
  let schiffA = {};
  if (opt.schiff) {                                                       // Schiff liegt hinter dem Steg (Ebene 29: vor den Häusern, hinter Sand/Platz/Steg), Wellenband davor
    schiffA = redForceRumpf(ort, ort.schicht(29, 1), 1050, 500, { zeit: opt.zeit }) ?? {};
    wellen(ort.schicht(31, 1).maler({ kontur: 3 }), 300, 1900, 476, mische(Z.meer, 0x2a6a9a, 0.2), { amp: 14, len: 200, yU: 452, schaum: 0xffffff, kontur: 3, freq: 1.4, phase: 2, seed: 11 });
  }
  // ---------------------------------------------------------------- Hintergrund-Leute (jeder mit Rolle und Ziel)
  if (leute) {
    const sl = ort.schicht(36, 1);
    mann(ort, sl, 1150, 408, 310, { tun: 'tragen', last: 'netz', weg: 560, tempo: 0.95, hemd: 0x8a9ab8, hut: 0xd8c070 });        // Fischer tragen Netz über den Steg
    mann(ort, sl, 1190, 428, 300, { tun: 'tragen', last: 'kiste', weg: 560, tempo: 0.95, phase: 0.35, hemd: 0xc8584a, haar: 0x6a4a2a });
    mann(ort, sl, 1436, 432, 300, { tun: 'angeln', hemd: 0xc8a85a, hut: 0xc8b070 });                                                 // Fischer am Stegende
    mann(ort, sl, 1665, 440, 290, { tun: 'waesche', hemd: 0xb0587a, haar: 0x4a2a1a, hose: 0x6a4a5a });                                // Dorffrau hängt Wäsche auf
    mann(ort, sl, 1890, 398, 300, { tun: 'zechen', hemd: 0x8ab0c8, haar: 0x3a2a1a });
    mann(ort, sl, 1960, 404, 300, { tun: 'zechen', phase: 2.2, hemd: 0xd8a85a, haar: 0xc8a070, spiegel: true });
    mann(ort, sl, 2320, 436, 290, { tun: 'hammer', hemd: 0x9a7a58, haar: 0x2a2420 });                                                // repariert ein Fass
    mann(ort, sl, 500, 430, 190, { tun: 'gehen', weg: 700, tempo: 1.7, hemd: 0xf0c870, hose: 0x6a8aa8, haar: 0x5a3a20 });             // Kind rennt am Strand
    mann(ort, sl, 560, 420, 175, { tun: 'gehen', weg: 700, tempo: 1.7, phase: 0.7, hemd: 0xd8587a, hose: 0x4a5a6a, haar: 0x2a2420 });
    mann(ort, sl, -560, 440, 300, { tun: 'fegen', hemd: 0xd8d0b8, haar: 0x7a6a5a });
    mann(ort, sl, 2050, 440, 290, { tun: 'winken', hemd: 0xe8d8b0, haar: 0x2a2420, hut: null });
    mann(ort, sl, 1500, 452, 260, { tun: 'gehen', weg: 380, tempo: 0.9, hemd: 0x6a8a5a, hut: 0xb8a060, phase: 3 });
  }
  // ---------------------------------------------------------------- Hund (wedelt, sitzt vor der Kneipe)
  { const hk = sd.knoten(); hk.position.set(1790, 392, 0); const hm = sd.maler({ kontur: 2.5, eltern: hk });
    hm.teil([[-28, 20], [24, 20], [26, 54], [-26, 56]], 0xb89060, { kontur: 2.5, schatten: 3, schraffur: false, glatt: 1 }); hm.kreis(30, 70, 17, 0xb89060, { kontur: 2.5, n: 12 }); hm.teil([[40, 62], [58, 60], [58, 70], [40, 74]], 0xd8b890, { kontur: 2 }); hm.flach(ellipse(54, 68, 4, 3, 0, 6), 0x15121a); hm.flach(ellipse(34, 74, 3, 3, 0, 6), 0x15121a);
    hm.teil([[18, 82], [28, 96], [30, 80]], 0x8a6a44, { kontur: 2 }); hm.linie([[-18, 20], [-18, 0]], 8, 0xa88050); hm.linie([[10, 20], [10, 0]], 8, 0xa88050);
    const sk = sd.knoten(hk); sk.position.set(-26, 46, 0); const sm2 = sd.maler({ kontur: 2.5, eltern: sk }); sm2.teil([[0, -4], [-40, 8], [-36, 0], [0, 4]], 0xb89060, { kontur: 2 });
    ort.jeBild((t) => { sk.rotation.z = 0.5 * Math.sin(t * 9); hk.position.y = 392 + 2 * Math.max(0, Math.sin(t * 0.7)); }); }
  // ---------------------------------------------------------------- Vordergrund: Gras/Büsche links, Möwen, Blütenblätter
  treiben(ort, ort.schicht(86, 1.1), { n: 8, bereich: [ort.x0, 300, ort.x1, 1700], farben: [0xf6c0cc, 0xfbe0e4, 0xa9c86a], groesse: 18, v: 100, fall: 40 });
  voegel(ort, ort.schicht(85, 1.05), { n: 3, y0: 600, y1: 1100, groesse: 36, v: 90, kontur: 2.4, seed: 5, richtung: -1 });
  const sv = ort.schicht(84, 1.12), mv = sv.maler({ kontur: 4.5 });
  grasKante(mv, (x) => -150 + 24 * Math.sin(x * 0.01), X0 - 200, X1 + 200, mische(Z.gras, 0x3a7a3a, 0.1), { h: 60, schritt: 36, tief: 500, amp: 22, kontur: 4 });
  // Markenzeichen: in einen Fassdeckel am Steg gebrannt? Nein: A04/A05 → Red Force. Hier: kleines geschnitztes Zeichen am Pfosten des Stegs nicht nötig.
  return ort.fertig({
    strand: [-200, BO], steg: [1100, BO], steg_ende: [1440, BO], stegkante: [1100, PF + 12], poller: [1380, BO], platz: [1850, BO], kneipe_tuer: [kneipe.tuer?.[0] ?? 2010, BO + 10], kneipe: [1990, BO],
    brunnen: [1620, BO], pfad: [1500, BO], hafen: [1250, 420], brandung: [-200, 360], horizont: [540, HY], hut_stelle: [1210, BO], wasser_vorn: [1100, 200],
    schiff_bug: schiffA.bug ?? null, schiff_deck: schiffA.deck ?? null,
  }, { stegKante: PF, zeitName: opt.zeit ?? 'tag' });
}
