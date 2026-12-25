// wano.js – Wano (O01, O02, O10, O11): Kirschrosa, Lackrot, Holz, Tuschegrau. Neu gebaut, boden = 420, 3400 breit, Ruffy-Maßstab 0,45 (≈ 720 px).
// opt.teil: 'dorf' (Standard) | 'steinbruch' | 'hauptstadt' | 'dach'      opt.zeit: 'tag' (Standard) | 'abend' | 'nacht' (Fest-Nacht, Laternen glühen) | 'morgen'
//   dorf       : weit die rote Bogenbrücke über den Fluss, Reisfelder, Kirschbäume, Berg mit Dunst, Holzhäuser mit Noren (Stoffvorhang mit gesticktem Markenzeichen, weht), Händler, Samurai.
//                Anker: mitte, links, rechts, noren [-260,420] (Laden mit Noren), bruecke [1500,420] (Fuß der Brücke) / brueckeOben [1500,830] (Scheitel), fluss [1500,300], markt [900,420]
//   steinbruch : graue Felsterrassen (mehrere Ebenen), Gefangene schleppen Steine, Loren auf Gleisen, Wachturm mit schwenkendem Lichtkegel, Zaun, Staub.
//                Anker: mitte, turm [1900,420], grube [400,420], rand [-300,1100] (obere Terrasse).
//   hauptstadt : Fest-Straße mit Menge (3 Tiefen), Laternenschnüre, Fackeln, steigende Laternen, Bühne (anker buehne [540,560] oben), Burg (Orochi) auf dem Hügel (anker burg).
//   dach       : Dachfläche eines Holzhauses am Morgen, Ziegelreihen, Giebel, Schornstein mit Rauch, Nachbardächer, Katze, Vögel, Morgensonne. Anker: dachmitte [540,420], first [540,460], rand [1300,420].
// Bewegung je Ansicht ≥ 4: Kirschblüten fallen, Wasser wellt, Noren/Fahnen wehen, Laternen schwingen und steigen, Leute gehen, Rauch steigt, Vögel, Wolken, Lichtkegel schwenkt, Loren rollen, Fackeln flackern.
import { Ort, himmel, wolkenZug, huegel, berge, baum, bueschel, klumpen, stein, fahne, voegel, rauch, treiben, wellen, kiste, fass, dunkler, heller, mische, zufall, R, wind, blattForm, regen } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { zeichen } from '../motor/markenzeichen2d.js';
import { blendMat, schleier, bildSchleier, flocken, leute, lichtStrahlen, mod, k01, sm } from './o4_bau.js';

const LACK = 0xb8323a, HOLZ = 0x8a5e3a, HOLZD = 0x5a3a24, KIRSCH = 0xf0a8be, TUSCHE = 0x3c3a44, STROH = 0xd8c080;
const HIMMEL = {
  tag: [0xfaf0e0, 0xd8ecf0, 0xa8d4ea, 0x78b4dc], abend: [0xf8d8a0, 0xf0a878, 0xd0788a, 0x8a5a8e, 0x5a4a80],
  nacht: [0x3a3a68, 0x2a2c58, 0x1e2048, 0x161a3c, 0x101430], morgen: [0xfce8d0, 0xf8d0b0, 0xe8b8b8, 0xb8c8e0, 0x88a8d4],
};
const DUNST = { tag: [0xcfe0ec, 0.4], abend: [0xe8b0a0, 0.4], nacht: [0x2a2c58, 0.45], morgen: [0xf0d0c0, 0.4] };

/** Kirschbaum: Stamm + Krone aus Blüten-Klumpen */
function kirschbaum(m, x, y, h, seed, o = {}) {
  const r = zufall(seed), kw = o.kontur ?? m.kontur, f = o.farbe ?? KIRSCH;
  m.teil([[x - h * 0.05, y], [x + h * 0.05, y], [x + h * 0.035, y + h * 0.4], [x + h * 0.02, y + h * 0.55], [x - h * 0.02, y + h * 0.55], [x - h * 0.04, y + h * 0.4]], 0x5a3e34, { kontur: kw, glatt: 1, schatten: h * 0.012, schraffur: false });
  m.linie([[x, y + h * 0.35], [x - h * 0.2, y + h * 0.55]], h * 0.03, 0x5a3e34); m.linie([[x, y + h * 0.4], [x + h * 0.22, y + h * 0.58]], h * 0.03, 0x5a3e34);
  const kn = []; for (let i = 0; i < 7; i++) kn.push([x + (r() - 0.5) * h * 0.7, y + h * (0.62 + r() * 0.3), h * (0.17 + r() * 0.1), h * (0.12 + r() * 0.08)]);
  kn.push([x, y + h * 0.78, h * 0.3, h * 0.2]);
  m.wiege(wind(y + h * 0.4, h * 0.6, h * 0.012, { phase: x * 0.01, freq: 0.9 }));
  for (const [cx, cy, rx, ry] of kn) { m.teil(ellipse(cx, cy, rx, ry, 0, 18), [f, heller(f, 0.1), dunkler(f, 0.06)][Math.floor(r() * 3)], { kontur: kw, schatten: rx * 0.1, schraffur: false }); }
  m.wiege(null);
}
/** Holzhaus mit Ziegel-/Strohdach, Schiebetüren (Shoji), Veranda, Laterne. */
function haus(m, x, y, w, h, o = {}) {
  const kw = o.kontur ?? m.kontur, dc = o.dach ?? TUSCHE, holz = o.holz ?? HOLZ;
  m.teil([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]], holz, { kontur: kw, schatten: w * 0.04, schraffur: false });
  for (let i = 1; i < 12; i++) m.linie([[x - w / 2 + i * w / 12, y + 4], [x - w / 2 + i * w / 12, y + h - 4]], 1.6, dunkler(holz, 0.18));
  const n = o.shoji ?? 2, sw = w * 0.34, sh = h * 0.62;
  for (let i = 0; i < n; i++) { const sx = x - w * 0.22 + i * w * 0.44 - sw / 2; m.rechteck(sx, y + h * 0.12, sw, sh, 0xf4ecd8, { kontur: kw * 0.8 }); for (let j = 1; j < 4; j++) m.linie([[sx + j * sw / 4, y + h * 0.12], [sx + j * sw / 4, y + h * 0.12 + sh]], 1.8, HOLZD); for (let j = 1; j < 5; j++) m.linie([[sx, y + h * 0.12 + j * sh / 5], [sx + sw, y + h * 0.12 + j * sh / 5]], 1.8, HOLZD); }
  m.rechteck(x - w / 2 - 20, y + h * 0.06, w + 40, 18, HOLZD, { kontur: kw });                                                // Veranda-Balken
  const rh = h * 0.5;
  m.teil([[x - w / 2 - 70, y + h], [x + w / 2 + 70, y + h], [x + w / 2 - 20, y + h + rh], [x - w / 2 + 20, y + h + rh]], dc, { kontur: kw, schatten: 10, schraffur: false });
  for (let k = 1; k < 10; k++) m.linie([[x - w / 2 - 70 + k * (w + 140) / 10, y + h + 4], [x - w / 2 + 20 + k * (w - 40) / 10, y + h + rh - 4]], 2, dunkler(dc, 0.25));
  m.teil([[x - w / 2 - 80, y + h - 4], [x - w / 2 - 70, y + h + 22], [x + w / 2 + 70, y + h + 22], [x + w / 2 + 80, y + h - 4]], dunkler(dc, 0.2), { kontur: kw * 0.8 });
}
/** Papierlaterne (Chochin): rot, Rippen, schwingt (nur Figur: knoten k) */
function laterne(s, x, y, g, f, seed, ort, o = {}) {
  const k = s.knoten(), m = s.maler({ kontur: o.kontur ?? 3, eltern: k });
  m.linie([[0, 0], [0, g * 0.5]], 3, 0x2a2420); m.teil(ellipse(0, -g * 0.55, g * 0.5, g * 0.62, 0, 16), f, { kontur: o.kontur ?? 3, schatten: g * 0.06, schraffur: false });
  for (let i = -2; i <= 2; i++) m.linie([[i * g * 0.2, -g * 1.1], [i * g * 0.2 * 0.7, -g * 0.12]], 1.8, dunkler(f, 0.3));
  m.rechteck(-g * 0.24, -g * 1.2, g * 0.48, g * 0.12, 0x2a2420, { kontur: 2 }); m.rechteck(-g * 0.24, -g * 0.14, g * 0.48, g * 0.1, 0x2a2420, { kontur: 2 });
  const gl = s.maler({ kontur: 0, eltern: k, ohneTon: true }), bm = blendMat(ort, (t) => (o.glut ?? 0)); if (o.glut !== undefined) { gl.flach(ellipse(0, -g * 0.55, g * 1.5, g * 1.5, 0, 24), 0xffc060, { alpha: 0.22 }); bm.maler(gl); }
  k.position.set(x, y, 0); ort.jeBild((t) => { k.rotation.z = Math.sin(t * 1.4 + seed) * 0.08; });
  return k;
}

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'dorf', zeit = opt.zeit ?? 'tag';
  if (teil === 'steinbruch') return steinbruch(b, opt, zeit);
  if (teil === 'hauptstadt') return hauptstadt(b, opt, zeit === 'tag' ? 'nacht' : zeit);
  if (teil === 'dach') return dach(b, opt, opt.zeit ?? 'morgen');
  return dorf(b, opt, zeit);
}
const sonneUndHimmel = (ort, X0, X1, zeit, hoehe, sx = 1700, sy = 1500) => {
  const s0 = ort.schicht(0, 0.04), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 300, X1 + 300, 380, hoehe, HIMMEL[zeit]);
  const ms = ort.schicht(1, 0.05).maler({ kontur: 0, ohneTon: true });
  if (zeit === 'nacht') { ms.flach(ellipse(sx, sy, 140, 140, 0, 36), 0xe8ecf8, { alpha: 0.18 }); ms.flach(ellipse(sx, sy, 90, 90, 0, 32), 0xf4f4fa); const r = zufall(5); for (let i = 0; i < 80; i++) ms.flach(ellipse(X0 + r() * (X1 - X0), 1300 + r() * (hoehe - 1400), 5 + r() * 4, 5 + r() * 4, 0, 6), 0xffffff, { alpha: 0.9 }); }
  else { const c = zeit === 'abend' ? 0xffc898 : zeit === 'morgen' ? 0xffe8c0 : 0xfff6dc; ms.flach(ellipse(sx, zeit === 'tag' ? sy + 400 : sy - 500, 240, 240, 0, 40), c, { alpha: 0.28 }); ms.flach(ellipse(sx, zeit === 'tag' ? sy + 400 : sy - 500, 130, 130, 0, 36), c); }
  wolkenZug(ort, ort.schicht(3, 0.1), [{ x: -600, y: 1700, b: 640, h: 70, v: 12, seed: 2 }, { x: 900, y: 1900, b: 720, h: 80, v: 9, seed: 4 }, { x: 1900, y: 1550, b: 560, h: 62, v: 14, seed: 6 }], { farbe: zeit === 'nacht' ? 0x4a4a78 : zeit === 'abend' ? 0xf0b0a0 : 0xffffff, schattenFarbe: zeit === 'nacht' ? 0x2a2c58 : zeit === 'abend' ? 0xc07888 : 0xc4d8ea, kontur: 2.5 });
};

// ===================================================== DORF =====================================================
function dorf(b, opt, zeit) {
  const ort = new Ort(b, { breite: 3400, hoehe: 3000, boden: 420 }), rz = zufall(30);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 420, DU = DUNST[zeit], nacht = zeit === 'nacht', glut = nacht ? 1 : zeit === 'abend' ? 0.6 : 0;
  sonneUndHimmel(ort, X0, X1, zeit, 3000);
  voegel(ort, ort.schicht(4, 0.12), { n: 4, y0: 1300, y1: 1900, groesse: 30, v: 56, farbe: 0x3c3a44, spitze: 0x1e1c24, kontur: 2, seed: 4 });
  // Berg mit Dunst + Schloss fern
  const s1 = ort.schicht(10, 0.25), m1 = s1.maler({ kontur: 3, dunst: DU });
  berge(m1, X0, X1, 560, 900, nacht ? 0x2e3050 : 0x8a98a8, { seed: 8, n: 7, kontur: 3, tief: 260 });
  m1.teil([[1450, 620], [1700, 1260], [1790, 1420], [1900, 1260], [2150, 620]], nacht ? 0x3a3c60 : 0x9aa8b8, { kontur: 3, glatt: 1, schatten: 30, schraffur: false });
  const s1b = ort.schicht(11, 0.32), m1b = s1b.maler({ kontur: 3, dunst: DU });
  huegel(m1b, (x) => 520 + 70 * Math.sin(x * 0.004) + 30 * Math.sin(x * 0.012), X0, X1, 340, nacht ? 0x2a4048 : 0x78a078, { kontur: 3 });
  // Reisfelder (Terrassen) und Kirschbäume (mittlere Tiefe)
  const s2 = ort.schicht(18, 0.5), m2 = s2.maler({ kontur: 3, dunst: [DU[0], 0.2] });
  for (let j = 0; j < 3; j++) { const y = 380 + j * 60; m2.teil([[X0, y], [X1, y], [X1, y + 50], [X0, y + 50]], [0x9ac070, 0x88b060, 0xa8c880][j], { kontur: 3, schatten: 4 }); for (let x = X0 + (j * 37) % 60; x < X1; x += 60) m2.linie([[x, y + 4], [x + 8, y + 40]], 2.4, 0x6a9850); }
  for (let i = 0; i < 12; i++) kirschbaum(m2, X0 + 100 + i * 290 + rz() * 80, 440, 520 + rz() * 240, i + 5, { kontur: 3, farbe: nacht ? 0xa8789a : KIRSCH });
  // Fluss (hinter dem Boden) + rote Bogenbrücke
  const sF = ort.schicht(24, 0.8), mF = sF.maler({ kontur: 3.5 }), FX = 1500;
  mF.rechteck(X0, 260, X1 - X0, 220, nacht ? 0x20386a : 0x5aa0c8, { kontur: 3.5, schatten: 6 });
  { const bm = blendMat(ort, () => 0.85), ml = sF.maler({ kontur: 0, ohneTon: true }); bm.maler(ml); ml.wiege((x) => [12, 0, x * 0.02, 1.3]); for (let i = 0; i < 40; i++) ml.linie([[X0 + i * 100 + rz() * 40, 280 + rz() * 180], [X0 + i * 100 + 60, 280 + rz() * 180]], 4, nacht ? 0x5a78b0 : 0xcce8f4, { alpha: 0.8 }); }
  const bk = [[FX - 480, 440], [FX - 330, 600], [FX - 150, 770], [FX, 830], [FX + 150, 770], [FX + 330, 600], [FX + 480, 440]];                     // Brückenbogen
  mF.linie(bk, 66, 0x1c1418); mF.linie(bk, 54, LACK); mF.linie(bk.map(([x, y]) => [x, y + 28]), 14, dunkler(LACK, 0.3));
  mF.linie(bk.map(([x, y]) => [x, y + 150]), 22, 0x1c1418); mF.linie(bk.map(([x, y]) => [x, y + 150]), 14, 0xe8d8b8);
  for (let i = 0; i <= 12; i++) { const u = (i / 12) * 2 - 1, x = FX + u * 470, yb = 440 + (830 - 440) * (1 - u * u) - 20; mF.linie([[x, yb + 60], [x, yb + 150]], 7, LACK); }
  mF.rechteck(FX - 540, 420, 100, 60, 0x6a5a50, { kontur: 3.5 }); mF.rechteck(FX + 440, 420, 100, 60, 0x6a5a50, { kontur: 3.5 });
  for (const sx of [-1, 1]) { mF.linie([[FX + sx * 470, 440], [FX + sx * 470, 640]], 12, HOLZD); mF.kreis(FX + sx * 470, 660, 36, 0xf4e8d0, { kontur: 3.5, n: 14 }); }
  // Boden
  const s4 = ort.schicht(30, 1), m4 = s4.maler({ kontur: 3.5 });
  m4.teil([[X0, -1200], [X0, BO], [X1, BO], [X1, -1200]], nacht ? 0x7a6a58 : 0xc8b088, { kontur: 3.5, schatten: 16 });
  for (let i = 0; i < 60; i++) m4.flach(ellipse(X0 + rz() * (X1 - X0), -130 + rz() * 540, 18 + rz() * 36, 4 + rz() * 6, 0, 10), i % 2 ? 0xb09870 : 0xdcc8a0, { art: 2 });
  for (let i = 0; i < 70; i++) { const x = X0 + rz() * (X1 - X0), y = -150 + rz() * 560; m4.kreis(x, y, 4 + rz() * 6, KIRSCH, { kontur: 0, n: 5 }); }
  // Holzhäuser (Straße rechts und links) + Laden mit Noren
  const s5 = ort.schicht(34, 1), m5 = s5.maler({ kontur: 4 });
  haus(m5, -820, BO - 4, 640, 640, { kontur: 4, dach: TUSCHE, shoji: 2 });
  haus(m5, 2260, BO - 4, 700, 680, { kontur: 4, dach: 0x4a3c44, shoji: 3 });
  // Laden (anker noren) – Noren-Vorhang am Eingang
  const LX = -260;
  m5.teil([[LX - 260, BO - 4], [LX + 260, BO - 4], [LX + 260, BO + 600], [LX - 260, BO + 600]], 0x9a6a42, { kontur: 4, schatten: 14, schraffur: false });
  for (let i = 1; i < 14; i++) m5.linie([[LX - 260 + i * 40, BO + 6], [LX - 260 + i * 40, BO + 594]], 1.8, dunkler(0x9a6a42, 0.18));
  m5.rechteck(LX - 200, BO + 20, 400, 380, 0x2a2018, { kontur: 4 });                                                              // Eingang dunkel
  m5.teil([[LX - 330, BO + 600], [LX + 330, BO + 600], [LX + 220, BO + 800], [LX - 220, BO + 800]], TUSCHE, { kontur: 4, schatten: 10, schraffur: false });
  m5.rechteck(LX - 270, BO + 410, 540, 24, HOLZD, { kontur: 4 });
  const sN = ort.schicht(36, 1), mN = sN.maler({ kontur: 3.5 });                                                                    // Stange + Noren (3 Bahnen mit Zeichen in der Mitte)
  mN.rechteck(LX - 240, BO + 392, 480, 20, 0x2a2018, { kontur: 3.5 });
  const nk = [];
  for (let i = 0; i < 4; i++) { const k = sN.knoten(), m = sN.maler({ kontur: 3, eltern: k }); k.position.set(LX - 180 + i * 120, BO + 392, 0); m.teil([[-52, 0], [52, 0], [50, -370], [-50, -370]], i % 2 ? 0x2c3a5a : 0xe6dcc4, { kontur: 3, glatt: 0, schatten: 0 }); m.linie([[0, -4], [0, -366]], 2, dunkler(i % 2 ? 0x2c3a5a : 0xe6dcc4, 0.25)); m.rechteck(-52, -30, 104, 6, LACK, { kontur: 0 });
    if (i === 1 || i === 2) { const zt = zeichen(b, { art: 'gestickt', x: 0, y: -190, breite: 96, ordnung: 5000, farbe: i === 1 ? 0xf4e8c8 : 0x14100c, licht: i === 1 ? 0x14100c : 0xe8dcc0, dreh: 0 }); k.add(zt); }
    nk.push([k, i]); }
  ort.jeBild((t) => { for (const [k, i] of nk) { k.rotation.z = Math.sin(t * 1.5 + i * 0.7) * 0.05; k.scale.x = 1 + Math.sin(t * 2.1 + i) * 0.04; } });
  // Laternen am Laden, an Häusern; Markt: Stände mit Waren
  laterne(sN, LX - 330, BO + 560, 70, LACK, 1, ort, { glut, kontur: 3 }); laterne(sN, LX + 330, BO + 560, 70, LACK, 2, ort, { glut, kontur: 3 });
  for (const [x, c] of [[760, LACK], [1020, 0x3a6a5a]]) { m5.rechteck(x - 150, BO + 4, 300, 150, HOLZ, { kontur: 4, schatten: 8 }); for (let k = 0; k < 6; k++) m5.kreis(x - 110 + k * 44, BO + 190, 22, [0xe8d870, 0xd8603a, 0x78a850][k % 3], { kontur: 3, n: 10 }); m5.linie([[x - 150, BO + 154], [x - 150, BO + 600]], 8, HOLZD); m5.linie([[x + 150, BO + 154], [x + 150, BO + 600]], 8, HOLZD); m5.teil([[x - 190, BO + 560], [x + 190, BO + 560], [x + 160, BO + 680], [x - 160, BO + 680]], c, { kontur: 4, schatten: 6 }); }
  // Leute: Händler, Samurai, Dörfler
  const sL = ort.schicht(52, 1);
  leute(ort, sL, -300, 400, BO - 40, 560, { kopf: 'mensch', hemd: 0x2c3a5a, hose: 0x3a3a48, hut: STROH, tempo: 0.28, phase: 0.4, tragen: 'korb' });
  leute(ort, sL, 700, 1500, BO - 70, 600, { kopf: 'mensch', hemd: 0x5a2a3a, hose: 0x22222c, haar: 0x14141c, tempo: 0.3, phase: 2, tragen: 'speer' });
  leute(ort, sL, 2100, 1300, BO - 30, 540, { kopf: 'mensch', hemd: 0x3a5a4a, hose: 0x4a3a2a, hut: STROH, tempo: 0.27, phase: 3.3, tragen: 'kiste' });
  leute(ort, sL, 900, 900, BO - 20, 560, { kopf: 'mensch', hemd: 0x9a5a3a, hose: 0x3a3a48, steht: true, phase: 1 });
  // Blüten, Vögel, Rauch, Laternen-Schnur
  flocken(ort, ort.schicht(60, 1), { n: 60, bereich: [X0, 0, X1, 2000], v: 40, fall: 36, groesse: 8, farbe: KIRSCH, seed: 41, schwank: 40 });
  flocken(ort, ort.schicht(86, 1.2), { n: 14, bereich: [X0, 0, X1, 1800], v: 50, fall: 60, groesse: 14, farbe: 0xf4b8cc, seed: 42, schwank: 60 });
  rauch(ort, ort.schicht(33, 0.97), -600, BO + 940, { n: 5, groesse: 1.8, farbe: nacht ? 0x5a5a80 : 0xe0dcd8, hoehe: 800, dauer: 9, drift: 140 });
  const s84 = ort.schicht(84, 1.1), m84 = s84.maler({ kontur: 4.5 });
  for (let i = 0; i < 9; i++) { const x = X0 + 150 + i * 400 + rz() * 150; for (let k = -2; k <= 2; k++) m84.teil([[x + k * 22 - 8, -100], [x + k * 30, -100 + 150 * (1 - Math.abs(k) * 0.1)], [x + k * 22 + 8, -100]], 0x4a7a4a, { kontur: 4 }); for (let k = 0; k < 5; k++) m84.kreis(x - 50 + k * 25, -20 + rz() * 40, 12, [KIRSCH, 0xf4b8cc, 0xffffff][k % 3], { kontur: 2.5, n: 8 }); }
  { const sO = ort.schicht(85, 1.15), mO = sO.maler({ kontur: 4.5 }); mO.linie([[X0, 2550], [X0 + 900, 2300], [X0 + 1800, 2420]], 34, 0x5a3e34); klumpen(mO, [[X0 + 300, 2380, 260, 130], [X0 + 800, 2330, 300, 150], [X0 + 1400, 2400, 280, 140], [X0 + 1800, 2440, 240, 120]], nacht ? 0xa8789a : KIRSCH, { kontur: 4.5, schatten: 14, schattenFarbe: dunkler(KIRSCH, 0.12), schraffur: false }); }
  if (nacht || zeit === 'abend') bildSchleier(ort, nacht ? 0x14183c : 0xff8040, () => (nacht ? 0.32 : 0.1), { alpha: 1, ebene: 87 });
  return ort.fertig({ mitte: [540, BO], links: [200, BO], rechts: [900, BO], noren: [LX, BO], bruecke: [FX, BO], brueckeOben: [FX, 830], fluss: [FX, 300], markt: [900, BO] });
}

// ===================================================== STEINBRUCH =====================================================
function steinbruch(b, opt, zeit) {
  const ort = new Ort(b, { breite: 3400, hoehe: 3600, boden: 420 }), rz = zufall(31);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 420, nacht = zeit === 'nacht', DU = [nacht ? 0x2a2c58 : 0xb0b4c0, 0.4];
  sonneUndHimmel(ort, X0, X1, zeit === 'tag' ? 'tag' : zeit, 3600);
  // fern: graue Felswände
  const s1 = ort.schicht(10, 0.3), m1 = s1.maler({ kontur: 3, dunst: DU });
  berge(m1, X0, X1, 600, 1200, nacht ? 0x34364c : 0x8a8c98, { seed: 12, n: 6, kontur: 3, tief: 300 });
  const s2 = ort.schicht(16, 0.5), m2 = s2.maler({ kontur: 3.5, dunst: [DU[0], 0.22] });
  for (let i = 0; i < 6; i++) { const x = X0 + 150 + i * 620 + rz() * 100, w = 420 + rz() * 160, h = 900 + rz() * 700; const p = [[x - w / 2, 400], [x - w * 0.42, 400 + h * 0.4], [x - w * 0.3, 400 + h * 0.8], [x - w * 0.1, 400 + h], [x + w * 0.2, 400 + h * 0.92], [x + w * 0.44, 400 + h * 0.5], [x + w / 2, 400]]; m2.teil(p, [0x7a7c88, 0x6e707c][i % 2], { kontur: 3.5, schatten: 24, schraffur: true }); for (let k = 1; k < 6; k++) m2.linie([[x - w * 0.46 + rz() * 20, 400 + h * k / 6], [x + w * 0.46 - rz() * 20, 400 + h * (k / 6 + 0.04)]], 2.4, 0x585a68); }
  // Terrassen (oben, mittlere Tiefe): Gefangene
  const s3 = ort.schicht(26, 0.8), m3 = s3.maler({ kontur: 4 });
  for (const [x0, x1, y, h] of [[-1300, 1100, 1050, 130], [1300, 2400, 780, 110], [-900, 300, 1500, 120]]) {
    m3.teil([[x0, y - 700], [x1, y - 700], [x1, y + h], [x0, y + h]], 0x8a8c98, { kontur: 4, schatten: 14, schraffur: false });
    for (let k = 0; k < 8; k++) m3.linie([[x0 + rz() * 200, y - 20 - k * 70], [x1 - rz() * 200, y - 26 - k * 70]], 2.6, 0x666a78);
    m3.rechteck(x0, y + h - 24, x1 - x0, 24, 0xa0a2ae, { kontur: 4 });
    for (let x = x0 + 40; x < x1; x += 260) { m3.linie([[x, y + h], [x, y + h + 100]], 10, HOLZD); }
    m3.linie([[x0, y + h + 90], [x1, y + h + 90]], 12, HOLZD);
  }
  const sT = ort.schicht(40, 0.85);
  leute(ort, sT, -1100, 900, 1180, 420, { kopf: 'mensch', hemd: 0x6a5a48, hose: 0x4a4038, haar: 0x2a2420, tempo: 0.22, phase: 0.3, tragen: 'kiste' });
  leute(ort, sT, 1500, 2300, 890, 400, { kopf: 'mensch', hemd: 0x5a5448, hose: 0x3a3a34, haar: 0x2a2420, tempo: 0.22, phase: 1.7, tragen: 'kiste' });
  leute(ort, sT, -700, 100, 1620, 380, { kopf: 'mensch', hemd: 0x625a4a, hose: 0x40382e, haar: 0x2a2420, tempo: 0.2, phase: 2.9, tragen: 'kiste' });
  // Wachturm mit Lichtkegel (schwenkt)
  const TX = 1900, sW = ort.schicht(30, 1), mW = sW.maler({ kontur: 4.5 });
  for (const dx of [-90, 90]) mW.linie([[TX + dx, BO], [TX + dx * 0.7, 1500]], 26, HOLZD);
  for (let k = 0; k < 6; k++) mW.linie([[TX - 90 + k * 8, BO + 60 + k * 190], [TX + 90 - k * 8, BO + 150 + k * 190]], 8, HOLZ);
  mW.rechteck(TX - 190, 1500, 380, 40, HOLZD, { kontur: 4.5 }); mW.rechteck(TX - 150, 1540, 300, 220, HOLZ, { kontur: 4.5, schatten: 8 }); mW.rechteck(TX - 110, 1590, 220, 110, 0x2a2420, { kontur: 3.5 });
  mW.teil([[TX - 230, 1760], [TX + 230, 1760], [TX + 150, 1920], [TX - 150, 1920]], TUSCHE, { kontur: 4.5, schatten: 8 });
  { const kn = sW.knoten(), m = sW.maler({ kontur: 0, eltern: kn, ohneTon: true }), bm = blendMat(ort, () => (nacht ? 0.55 : 0.2)); bm.maler(m);
    kn.position.set(TX, 1650, 0); m.flach([[0, 0], [1500, 260], [1500, -420]], 0xfff4c8, { alpha: 0.5 }); m.flach(ellipse(0, 0, 60, 60, 0, 16), 0xfff0b0, { alpha: 0.8 });
    ort.jeBild((t) => { kn.rotation.z = -0.15 + Math.sin(t * 0.6) * 0.5; }); }
  // Loren auf Gleisen, Steinbrocken, Gruben
  const s4 = ort.schicht(32, 1), m4 = s4.maler({ kontur: 3.5 });
  m4.teil([[X0, -1200], [X0, BO], [X1, BO], [X1, -1200]], 0x8a8478, { kontur: 3.5, schatten: 16 });
  for (let i = 0; i < 90; i++) { const x = X0 + rz() * (X1 - X0), y = -140 + rz() * 540; m4.kreis(x, y, 6 + rz() * 12, [0x6a665c, 0xa09a8c, 0x7a766a][i % 3], { kontur: 1.8, n: 7, ry: 5 + rz() * 6 }); }
  for (let y of [220, 120]) { m4.linie([[X0, y], [X1, y]], 8, 0x4a4036); for (let x = X0; x < X1; x += 70) m4.linie([[x, y + 26], [x, y - 26]], 10, HOLZD); }
  const lore = (x0, x1, y, ph) => { const s = ort.schicht(42, 1), k = s.knoten(), m = s.maler({ kontur: 4, eltern: k }); m.teil([[-120, 40], [120, 40], [150, 230], [-150, 230]], 0x5a5a66, { kontur: 4, schatten: 8, schraffur: false }); for (let i = 0; i < 6; i++) m.kreis(-100 + i * 40, 240 + Math.sin(i) * 10, 28 + (i % 3) * 8, [0x8a8a94, 0xa4a4ae][i % 2], { kontur: 3, n: 9 });
    const ws = []; for (const dx of [-80, 80]) { const w = s.knoten(k); w.position.set(dx, 40, 0); const mw = s.maler({ kontur: 3.5, eltern: w }); mw.kreis(0, 0, 44, 0x3a3a44, { kontur: 3.5, n: 14 }); mw.linie([[0, 0], [30, 0]], 6, 0x8a8a94); ws.push(w); }
    ort.jeBild((t) => { const u = mod(t * 0.07 + ph, 1), x = x0 + (x1 - x0) * u; k.position.set(x, y + 20, 0); k.rotation.z = Math.sin(t * 9 + ph * 7) * 0.006; for (const w of ws) w.rotation.z = -x / 44; }); };
  lore(-1300, 2300, 90, 0.2); lore(2300, -1300, 190, 0.6);
  // Gefangene (am Boden) schleppen Steine, Wachen mit Speer
  const sL = ort.schicht(52, 1);
  leute(ort, sL, 100, 1000, BO - 70, 520, { kopf: 'mensch', hemd: 0x6a5a48, hose: 0x4a4038, haar: 0x2a2420, tempo: 0.26, phase: 0.2, tragen: 'kiste' });
  leute(ort, sL, 1300, 500, BO - 20, 540, { kopf: 'mensch', hemd: 0x5e5446, hose: 0x3a3a34, haar: 0x2a2420, tempo: 0.25, phase: 1.4, tragen: 'kiste' });
  leute(ort, sL, -400, 300, BO - 90, 500, { kopf: 'mensch', hemd: 0x625a4a, hose: 0x40382e, haar: 0x2a2420, tempo: 0.24, phase: 2.6, tragen: 'kiste' });
  leute(ort, sL, 1600, 1600, BO - 30, 600, { kopf: 'mensch', hemd: 0x2a2a42, hose: 0x22222c, haar: 0x14141c, steht: true, phase: 1, tragen: 'speer' });
  flocken(ort, ort.schicht(55, 1), { n: 50, bereich: [X0, 200, X1, 1500], v: 30, fall: 20, groesse: 7, farbe: 0xcfc8b8, seed: 51, schwank: 40 });
  rauch(ort, ort.schicht(14, 0.4), 300, 700, { n: 5, groesse: 3, farbe: 0xb8b0a4, hoehe: 900, dauer: 12, drift: 200 });
  voegel(ort, ort.schicht(4, 0.12), { n: 3, y0: 1700, y1: 2400, groesse: 30, v: 50, farbe: 0x3c3a44, spitze: 0x1e1c24, kontur: 2, seed: 6 });
  const s84 = ort.schicht(84, 1.1), m84 = s84.maler({ kontur: 4.5 });
  for (let i = 0; i < 8; i++) stein(m84, X0 + rz() * (X1 - X0), -130 + rz() * 70, 180 + rz() * 160, 110 + rz() * 90, [0x6a665c, 0x7a766a][i % 2], { kontur: 4.5 });
  return ort.fertig({ mitte: [540, BO], links: [200, BO], rechts: [900, BO], turm: [TX, BO], grube: [400, BO], rand: [-300, 1180] });
}

// ===================================================== HAUPTSTADT =====================================================
function hauptstadt(b, opt, zeit) {
  const ort = new Ort(b, { breite: 3400, hoehe: 3400, boden: 420 }), rz = zufall(32);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 420, nacht = zeit === 'nacht', DU = DUNST[zeit], glut = nacht ? 1 : zeit === 'abend' ? 0.6 : 0.1;
  sonneUndHimmel(ort, X0, X1, zeit, 3400);
  // Burg auf dem Hügel (Orochi): goldene Dächer
  const s1 = ort.schicht(10, 0.3), m1 = s1.maler({ kontur: 3.5, dunst: DU }), BX = 1500;
  huegel(m1, (x) => 560 + 160 * Math.exp(-(((x - BX) / 800) ** 2)) + 40 * Math.sin(x * 0.008), X0, X1, 360, nacht ? 0x2a4048 : 0x78a078, { kontur: 3 });
  for (let i = 0; i < 4; i++) { const w = 760 - i * 150, y = 700 + i * 230; m1.teil([[BX - w / 2, y], [BX + w / 2, y], [BX + w / 2 - 20, y + 150], [BX - w / 2 + 20, y + 150]], 0xf0e8d8, { kontur: 3.5, schatten: 10, schraffur: false }); m1.teil([[BX - w / 2 - 80, y + 150], [BX + w / 2 + 80, y + 150], [BX + w / 2 - 40, y + 240], [BX - w / 2 + 40, y + 240]], i % 2 ? 0xd8b840 : TUSCHE, { kontur: 3.5, schatten: 8 }); for (let k = 0; k < 4; k++) m1.rechteck(BX - w * 0.35 + k * w * 0.23, y + 30, 40, 70, nacht ? 0xffd890 : 0x42586e, { kontur: 2.5 }); }
  m1.teil([[BX - 260, 1560], [BX + 260, 1560], [BX + 80, 1700], [BX, 1900], [BX - 80, 1700]], 0xd8b840, { kontur: 3.5, glatt: 0 });
  // Häuserreihen hinten mit Laternen
  const s2 = ort.schicht(20, 0.6), m2 = s2.maler({ kontur: 3.5, dunst: [DU[0], 0.2] });
  for (let i = 0; i < 10; i++) { const x = X0 + 100 + i * 360 + rz() * 60; haus(m2, x, 400, 300 + rz() * 100, 300 + rz() * 180, { kontur: 3.5, dach: [TUSCHE, 0x4a3c44, 0x5a4a3c][i % 3], shoji: 2 }); }
  // Fest-Straße (Boden), Laternenschnüre
  const s4 = ort.schicht(30, 1), m4 = s4.maler({ kontur: 3.5 });
  m4.teil([[X0, -1200], [X0, BO], [X1, BO], [X1, -1200]], nacht ? 0x6a5a50 : 0xb89c78, { kontur: 3.5, schatten: 16 });
  for (let j = 0; j < 6; j++) { const y = BO - 24 - j * (30 + j * 8); m4.linie([[X0, y], [X1, y]], 2.2, nacht ? 0x4a3c36 : 0x8a7454); for (let x = X0 + ((j * 71) % 100); x < X1; x += 120 + j * 20) m4.linie([[x, y], [x + 4, y - 26 - j * 6]], 2, nacht ? 0x4a3c36 : 0x8a7454); }
  const sS = ort.schicht(36, 0.95);
  for (const [x0, x1, y0, y1] of [[X0, 600, 1500, 1620], [500, 1900, 1620, 1560], [1800, X1, 1560, 1500]]) {
    const pl = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pl.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 100]); } sS.maler({ kontur: 0 }).linie(pl, 4, 0x2a2018);
    for (let i = 1; i < 14; i += 1) laterne(sS, pl[i][0], pl[i][1] - 6, 60, [LACK, 0xe8a030, LACK, 0xf0e0b8][i % 4], i + x0, ort, { glut, kontur: 2.5 });
  }
  // Bühne (anker buehne)
  const sB = ort.schicht(42, 1), mB = sB.maler({ kontur: 4.5 }), BUX = 540;
  mB.rechteck(BUX - 560, BO - 20, 1120, 220, HOLZ, { kontur: 4.5, schatten: 12 }); for (let i = 1; i < 14; i++) mB.linie([[BUX - 560 + i * 80, BO - 14], [BUX - 560 + i * 80, BO + 192]], 2, HOLZD);
  mB.rechteck(BUX - 590, BO + 190, 1180, 34, HOLZD, { kontur: 4.5 }); for (const sx of [-1, 1]) { mB.rechteck(BUX + sx * 520 - 20, BO + 224, 40, 700, HOLZD, { kontur: 4.5 }); fahne(mB, BUX + sx * 520 + 20, BO + 920, 220, 380, sx < 0 ? LACK : 0x2c3a5a, { kontur: 3.5 }); }
  mB.rechteck(BUX - 560, BO + 700, 1120, 30, HOLZD, { kontur: 4 });
  // Menge in 3 Tiefen (hinten klein bis vorn groß)
  const sM1 = ort.schicht(44, 1), farb = [0xb8323a, 0x2c3a5a, 0x3a5a4a, 0x8a5a3a, 0x6a3a5a, 0xd8a030, 0x4a4a62];
  for (const [ebene, y, h, n] of [[26, BO - 10, 300, 22], [46, BO - 70, 540, 14], [54, BO - 150, 640, 9]]) {
    const sm2 = ort.schicht(ebene, ebene < 40 ? 0.9 : 1);
    for (let i = 0; i < n; i++) { const x = X0 + 150 + (i / n) * (X1 - X0 - 300) + rz() * 80; if (ebene === 54 && Math.abs(x - 540) < 280) continue; leute(ort, sm2, x, x, y, h, { kopf: 'mensch', hemd: farb[(i * 3 + ebene) % 7], hose: 0x2a2c3a, hut: i % 3 === 0 ? STROH : null, haar: 0x1c1814, steht: true, tempo: 1.2 + (i % 3) * 0.3, phase: rz() * 6 }); }
  }
  void sM1;
  // Fackeln, steigende Laternen, Funken
  for (const x of [-700, 100, 1000, 1900]) { const s = ort.schicht(38, 1), m = s.maler({ kontur: 3.5 }); m.rechteck(x - 8, BO, 16, 330, HOLZD, { kontur: 3.5 }); m.teil([[x - 34, BO + 330], [x + 34, BO + 330], [x + 20, BO + 380], [x - 20, BO + 380]], 0x2a2420, { kontur: 3.5 });
    const kn = s.knoten(); kn.position.set(x, BO + 380, 0); const mf = s.maler({ kontur: 3, eltern: kn }); mf.teil([[-28, 0], [28, 0], [18, 70], [0, 130], [-18, 70]], 0xf08a30, { glatt: 1, kontur: 3 }); mf.teil([[-14, 6], [14, 6], [8, 50], [0, 86], [-8, 50]], 0xffd070, { glatt: 1, kontur: 0 });
    const gl = s.maler({ kontur: 0, ohneTon: true }), bm = blendMat(ort, (t) => (nacht ? 0.85 : 0.35) + 0.1 * Math.sin(t * 8 + x)); bm.maler(gl); gl.flach(ellipse(x, BO + 440, 300, 300, 0, 28), 0xffa850, { alpha: 0.12 });
    ort.jeBild((t) => { kn.scale.set(1 + 0.1 * Math.sin(t * 11 + x), 1 + 0.16 * Math.sin(t * 8.3 + x * 0.7), 1); kn.rotation.z = Math.sin(t * 6 + x) * 0.07; }); }
  { const s = ort.schicht(40, 0.9); treiben(ort, s, { n: 14, farben: [LACK, 0xe8a030, 0xf0e0b8], bereich: [X0, 400, X1, 3200], v: 26, fall: -70, groesse: 40, seed: 14, kontur: 2.5 }); }
  flocken(ort, ort.schicht(60, 1), { n: 40, bereich: [X0, 200, X1, 2200], v: 30, fall: -50, groesse: 6, farbe: 0xffb060, form: 'funke', seed: 31, k: () => (nacht ? 0.9 : 0.3) });
  flocken(ort, ort.schicht(61, 1), { n: 24, bereich: [X0, 0, X1, 2200], v: 40, fall: 30, groesse: 7, farbe: KIRSCH, seed: 32, schwank: 40 });
  const s84 = ort.schicht(84, 1.1), m84 = s84.maler({ kontur: 4.5 });
  for (let i = 0; i < 8; i++) { const x = X0 + 150 + i * 460 + rz() * 80; m84.teil([[x - 60, -60], [x + 60, -60], [x + 50, 60], [x - 50, 60]], 0x6a4a34, { kontur: 4.5, schatten: 4 }); m84.teil(ellipse(x, 60, 56, 24, 0, 12), 0xf0e0b8, { kontur: 4 }); }
  if (nacht) bildSchleier(ort, 0x14183c, () => 0.3, { alpha: 1, ebene: 87 });
  return ort.fertig({ mitte: [540, BO], links: [200, BO], rechts: [900, BO], buehne: [540, BO + 200], burg: [BX, 1500], menge: [540, BO - 80] });
}

// ===================================================== DACH =====================================================
function dach(b, opt, zeit) {
  const ort = new Ort(b, { breite: 3400, hoehe: 3000, boden: 420 }), rz = zufall(33);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 420, DU = DUNST[zeit];
  sonneUndHimmel(ort, X0, X1, zeit, 3000, 1500, 900);
  voegel(ort, ort.schicht(4, 0.12), { n: 6, y0: 900, y1: 1700, groesse: 30, v: 60, farbe: 0x3c3a44, spitze: 0x1e1c24, kontur: 2, seed: 3 });
  // ferne Stadt, Berge, Burg
  const s1 = ort.schicht(10, 0.3), m1 = s1.maler({ kontur: 3, dunst: DU });
  berge(m1, X0, X1, 400, 700, 0x8a98a8, { seed: 5, n: 7, kontur: 3, tief: 200 });
  const s2 = ort.schicht(16, 0.55), m2 = s2.maler({ kontur: 3.5, dunst: [DU[0], 0.25] });
  for (let i = 0; i < 12; i++) haus(m2, X0 + 100 + i * 310 + rz() * 60, 220, 280 + rz() * 90, 250 + rz() * 140, { kontur: 3.5, dach: [TUSCHE, 0x4a3c44, 0x5a4a3c][i % 3], shoji: 2 });
  for (let i = 0; i < 5; i++) kirschbaum(m2, X0 + 200 + i * 700, 240, 520, i + 7, { kontur: 3.5 });
  // Dachfläche: Ziegelreihen, First, Giebel
  const s4 = ort.schicht(30, 1), m4 = s4.maler({ kontur: 3.5 });
  m4.teil([[X0, -1200], [X0, BO], [X1, BO], [X1, -1200]], 0x4a4854, { kontur: 3.5, schatten: 14 });
  for (let j = 0; j < 16; j++) { const y = BO - 14 - j * 34; m4.linie([[X0, y], [X1, y]], 2.4, 0x2a2832); for (let x = X0 + (j % 2) * 40; x < X1; x += 80) m4.flach(ellipse(x, y - 9, 40, 14, 0, 12), j % 2 ? 0x585664 : 0x403e4a, { art: 2 }); }
  m4.rechteck(X0, BO, X1 - X0, 40, 0x2a2832, { kontur: 3.5 }); for (let x = X0; x < X1; x += 80) m4.kreis(x + 40, BO + 40, 24, 0x6a6878, { kontur: 3.5, n: 12, ry: 18 });        // First mit Firstziegeln
  const s5 = ort.schicht(34, 1), m5 = s5.maler({ kontur: 4 });
  m5.rechteck(1600, BO + 30, 160, 300, 0x8a6a50, { kontur: 4, schatten: 8 }); m5.rechteck(1580, BO + 320, 200, 36, 0x5a4a40, { kontur: 4 });
  rauch(ort, ort.schicht(33, 0.97), 1680, BO + 360, { n: 6, groesse: 2, farbe: 0xe8e4e0, hoehe: 900, dauer: 10, drift: 160 });
  // Katze (sitzt, Schwanz wedelt, Ohr zuckt)
  { const s = ort.schicht(36, 1), kn = s.knoten(), m = s.maler({ kontur: 3.5, eltern: kn }); m.teil([[-70, 0], [70, 0], [56, 150], [20, 230], [-30, 230], [-60, 140]], 0x3a3a44, { kontur: 3.5, glatt: 1, schatten: 6, schraffur: false }); m.teil(ellipse(0, 270, 58, 50, 0, 16), 0x3a3a44, { kontur: 3.5 });
    for (const sx of [-1, 1]) m.teil([[sx * 20, 300], [sx * 50, 360], [sx * 54, 296]], 0x3a3a44, { kontur: 3 }); m.flach(ellipse(-20, 276, 8, 5, 0, 8), 0xe8e040); m.flach(ellipse(20, 276, 8, 5, 0, 8), 0xe8e040);
    const sw = s.knoten(kn); sw.position.set(60, 20, 0); const ms = s.maler({ kontur: 3, eltern: sw }); ms.linie([[0, 0], [60, 40], [110, 20]], 16, 0x3a3a44);
    kn.position.set(1000, BO + 40, 0); ort.jeBild((t) => { sw.rotation.z = Math.sin(t * 2.4) * 0.5; }); }
  // Wäsche zum Trocknen, Wetterfahne
  { const s = ort.schicht(37, 1), m = s.maler({ kontur: 3 }); m.rechteck(-300, BO + 40, 16, 500, HOLZD, { kontur: 3 }); m.rechteck(500 - 300, BO + 40, 16, 500, HOLZD, { kontur: 3 }); m.linie([[-292, BO + 520], [208, BO + 520]], 5, 0x2a2018);
    for (let k = 0; k < 4; k++) { const kn = s.knoten(); kn.position.set(-240 + k * 110, BO + 520, 0); const mk = s.maler({ kontur: 2.5, eltern: kn }); mk.teil([[-40, 0], [40, 0], [44, -220], [-44, -220]], [0xe6dcc4, LACK, 0x2c3a5a, 0xf0e0b8][k], { kontur: 2.5, glatt: 0, schatten: 6 }); ort.jeBild((t) => { kn.rotation.z = Math.sin(t * 1.6 + k) * 0.08; kn.scale.x = 1 + Math.sin(t * 2.1 + k) * 0.06; }); } }
  flocken(ort, ort.schicht(60, 1), { n: 36, bereich: [X0, 0, X1, 2000], v: 40, fall: 30, groesse: 7, farbe: KIRSCH, seed: 61, schwank: 40 });
  if (zeit === 'morgen') bildSchleier(ort, 0xffd8a0, () => 0.1, { alpha: 1, ebene: 87 });
  return ort.fertig({ mitte: [540, BO + 40], dachmitte: [540, BO + 40], first: [540, BO + 40], links: [200, BO + 40], rechts: [900, BO + 40], rand: [1300, BO + 40] });
}
