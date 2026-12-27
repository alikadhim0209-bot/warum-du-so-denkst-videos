// samurai_dach.js – brennender Festsaal (Bühne im Vergnügungsviertel) im Schloss auf Onigashima, Land der Samurai:
// rot lackierte Holzwand, goldene Stellschirme mit Wellen-/Kiefernmalerei, kleine Bühne mit violettem Vorhang (Hörner-Schädel in Gold),
// Lampionkette, rote Säulen mit Goldringen, Galerie mit Geländer, Trommel, Sake-Fässer, umgekippte Tischchen, Dielenboden.
// Palette: Lackrot + Gold + Violett, dazu Feuer-Orange gegen kaltes Nachtblau (Loch).
// Optionen: feuer: 1 (Standard) | 0 = Saal vor dem Brand (keine Flammen, kein Rauch, keine Funken)
//           loch: 1 = großes gezacktes Loch rechts in der Wand (x 670–1080, y 720–1610): Nachthimmel, Mond, Hörner-Felsen (der Dinosaurier-Mann fliegt hinaus)
// Anker: mitte, links, rechts (y = boden), gegner (rechts, großer Gegner Maßstab bis 0.8), buehne (auf der Bühne, y 640), loch, vorhang, trommel
// Bewegt: Flammen + Lichthöfe, Rauch, Funken steigen, Lampions pendeln, Vorhang weht, Sterne funkeln, Wolken ziehen (Loch).
// Vor Figuren: Ebene 84 (Flammen + verkohlte Balken unten in den Ecken, y < 330), Ebene 86 (einzelne Funken).
import { Ort, himmel, wolkenZug, sterne, rauch, fass, stein, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { flamme } from './enies_raum.js';

const stueck = (pts) => (x) => { for (let i = 0; i < pts.length - 1; i++) if (x <= pts[i + 1][0]) { const [a, b] = [pts[i], pts[i + 1]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); } return pts[pts.length - 1][1]; };

export function baue(b, opt = {}) {
  const brennt = !(opt.feuer === 0 || opt.feuer === '0'), loch = !!opt.loch;
  const ort = new Ort(b, { breite: 2200, hoehe: 3000, boden: 420 });
  const X0 = ort.x0 - 260, X1 = ort.x1 + 260, WY = 560, YO = 2900, rz = zufall(88), kf = ort.kf;
  const LACK = 0xa02c34, LACKD = 0x7c2030, GOLD = 0xe6b446, VIO = 0x6a3490, HOLZ = 0x9c5e3a;

  // ---- Nacht hinter dem Loch
  const m0 = ort.schicht(0, 0.1).maler({ kontur: 0 });
  himmel(m0, X0 - 300, X1 + 300, 300, 3000, [0x3a3a7a, 0x30306c, 0x28285e, 0x202050]);
  sterne(m0, 300, 800, 1500, 2000, 60, { seed: 4 });
  m0.flach(ellipse(1010, 1420, 150, 150, 0, 40), 0xfff6d0, { alpha: 0.18 }); m0.flach(ellipse(1010, 1420, 92, 92, 0, 40), 0xfff6d8);
  wolkenZug(ort, ort.schicht(3, 0.2), [{ x: 500, y: 1250, b: 420, h: 90, v: 12, seed: 3 }, { x: 1150, y: 1000, b: 380, h: 80, v: 17, seed: 6 }], { kontur: 2.5, farbe: 0x6a6aa8, schattenFarbe: 0x4a4a84 });
  const mh = ort.schicht(6, 0.45).maler({ kontur: 3.5 });
  mh.teil([[560, 500], [640, 880], [760, 1000], [900, 940], [1000, 1080], [1140, 960], [1300, 1020], [1400, 500]], 0x2c2a58, { glatt: 2 });
  for (const s of [-1, 1]) mh.teil([[960 + s * 150, 1000], [960 + s * 260, 1170], [960 + s * 250, 1330], [960 + s * 200, 1180], [960 + s * 90, 1040]], 0x38346a, { glatt: 2 });

  // ---- Wand
  const sW = ort.schicht(12, 1), m = sW.maler({ kontur: 0 });
  const lU = [[670, 1040], [702, 960], [690, 880], [750, 830], [770, 760], [850, 770], [890, 720], [960, 790], [1020, 780], [1030, 900], [1070, 950], [1080, 1040]], lO = [[670, 1040], [720, 1130], [690, 1260], [760, 1330], [750, 1450], [830, 1500], [860, 1610], [930, 1560], [980, 1590], [1000, 1450], [1060, 1380], [1040, 1230], [1080, 1040]];
  const o = { xa: 670, xb: 1080, bot: stueck(lU), top: stueck(lO) };
  const frei = (x, y) => !loch || !(x > o.xa - 20 && x < o.xb + 20 && y > o.bot(Math.max(o.xa, Math.min(o.xb, x))) - 24 && y < o.top(Math.max(o.xa, Math.min(o.xb, x))) + 24);
  if (loch) {
    const xs = []; for (let i = 0; i <= 28; i++) xs.push(o.xa + (o.xb - o.xa) * i / 28);
    m.flach(R(X0, WY, o.xa, YO), LACK); m.flach(R(o.xb, WY, X1, YO), LACK);
    m.flach([[o.xa, WY], [o.xb, WY], ...xs.slice().reverse().map((x) => [x, o.bot(x)])], LACK); m.flach([[o.xb, YO], [o.xa, YO], ...xs.map((x) => [x, o.top(x)])], LACK);
  } else m.flach(R(X0, WY, X1, YO), LACK);
  for (let x = X0; x < X1; x += 130) for (let y = WY; y < 2150; y += 60) if (frei(x, y + 30)) { m.flach(R(x - 3, y, x + 3, y + 61), LACKD); if (frei(x + 65, y + 30)) m.flach(R(x + 60, y, x + 70, y + 61), mische(LACK, 0xff6050, 0.16)); }
  if (brennt) for (const [x, w] of [[-300, 500], [600, 420], [1350, 460]]) for (const [h, a] of [[900, 0.07], [600, 0.08], [330, 0.1]]) m.flach([[x - w, WY], [x + w, WY], [x + w * 0.5, WY + h], [x - w * 0.5, WY + h]], 0xff9a30, { alpha: a });
  const mk = sW.maler({ kontur: 5 });
  if (loch) { const xs = []; for (let i = 0; i <= 36; i++) xs.push(o.xa + (o.xb - o.xa) * i / 36); const rand = [...xs.map((x) => [x, o.bot(x)]), ...xs.slice().reverse().map((x) => [x, o.top(x)])]; rand.push(rand[0]);
    mk.linie(rand, 36, 0x4a1a24); mk.linie(rand, 10, kf);
    for (const [x, y, dx, dy] of [[670, 1040, -110, 50], [690, 1260, -80, 120], [860, 1610, -30, 170], [980, 1590, 80, 160], [1080, 1040, 130, -40], [1030, 900, 110, -100], [770, 760, -50, -110]]) { mk.linie([[x, y], [x + dx * 0.4, y + dy * 0.55], [x + dx * 0.55, y + dy * 0.45], [x + dx, y + dy]], [8, 2], kf); mk.teil([[x, y], [x + dx * 0.3, y + dy * 0.1], [x + dx * 0.25, y + dy * 0.32]], HOLZ, { kontur: 3 }); } }
  // Sockel + Balken + Galerie
  mk.rechteck(X0, WY, X1 - X0, 44, 0x3c2630, { kontur: 4 }); mk.rechteck(X0, 2150, X1 - X0, 70, 0x3c2630, { schatten: 8 }); mk.flach(R(X0, 2206, X1, 2216), GOLD);
  mk.rechteck(X0, 2220, X1 - X0, 700, 0x4a2c44, { kontur: 0 }); for (let x = X0 + 40; x < X1; x += 96) { mk.rechteck(x, 2230, 22, 190, 0xc03a3a, { kontur: 3.5 }); } mk.rechteck(X0, 2420, X1 - X0, 36, 0xc03a3a, { kontur: 4.5, schatten: 6 }); mk.rechteck(X0, 2300, X1 - X0, 16, 0xc03a3a, { kontur: 3 });
  for (let x = X0 + 150; x < X1; x += 420) mk.rechteck(x, 2456, 60, 500, 0x3c2630, { kontur: 4 });
  // Stellschirme (Gold, bemalt)
  const schirm = (x0, n, seed) => { const r = zufall(seed), pw = 150, y0 = WY + 44, h = 760;
    for (let i = 0; i < n; i++) { const x = x0 + i * pw, k = (i % 2 ? 14 : -14); const q = [[x, y0], [x + pw, y0], [x + pw, y0 + h + k], [x, y0 + h - k]];
      mk.teil(q, 0x2c2030, { kontur: 5 }); const g = [[x + 10, y0 + 10], [x + pw - 10, y0 + 10], [x + pw - 10, y0 + h + k - 12], [x + 10, y0 + h - k - 12]]; mk.teil(g, i % 2 ? GOLD : mische(GOLD, 0xb87a2a, 0.3), { kontur: 2.5 });
      for (let j = 0; j < 3; j++) { const wy = y0 + 60 + j * 46 + r() * 20; mk.linie([[x + 14, wy], [x + 50, wy + 26], [x + 86, wy], [x + 118, wy + 22], [x + pw - 14, wy + 4]], 7, [0x2c6a8a, 0x3c8aa8, 0xf4f0e0][j]); }
      if (i % 2 === 0) { const tx = x + 50 + r() * 50; mk.linie([[tx, y0 + 200], [tx + 12, y0 + 380], [tx - 8, y0 + 540]], [16, 8], 0x4a2c20); for (let c = 0; c < 4; c++) mk.kreis(tx - 30 + r() * 70, y0 + 420 + c * 62 + r() * 20, 44 + r() * 14, [0x2c6a4a, 0x3c8458][c % 2], { ry: 22, kontur: 3, n: 16 }); }
      else { mk.kreis(x + 76, y0 + 560 + r() * 60, 40, 0xc43a34, { kontur: 3 }); for (const [cx, cy] of [[40, 360], [96, 420]]) mk.kreis(x + cx, y0 + cy, 40, 0xf4f0e0, { ry: 15, kontur: 2.5, n: 16 }); } } };
  schirm(-620, 4, 3); if (!loch) schirm(700, 4, 7); schirm(loch ? 1260 : 1420, 3, 9);
  // Bühne + Vorhang
  const BX0 = 70, BX1 = 610;
  mk.rechteck(BX0 - 30, 1560, BX1 - BX0 + 60, 44, 0x3c2630, { kontur: 5 }); mk.flach(R(BX0 - 30, 1566, BX1 + 30, 1576), GOLD);
  const mv = sW.maler({ kontur: 5 }); mv.wiege((x, y) => { const k = (1560 - y) / 900; return k > 0.02 ? [14 * k, 0, x * 0.012 + k * 2, 1.2] : null; });
  const fal = []; for (let i = 0; i <= 14; i++) fal.push([BX0 + (BX1 - BX0) * i / 14, 670 + (i % 2) * 26]);
  mv.teil([[BX0, 1560], [BX1, 1560], ...fal.reverse()], VIO, { schatten: 10 }); for (let i = 1; i < 14; i += 2) { const x = BX0 + (BX1 - BX0) * i / 14; mv.linie([[x, 1550], [x + 6, 1100], [x, 700]], 5, dunkler(VIO, 0.3)); }
  { const cx = (BX0 + BX1) / 2, cy = 1150; mv.kreis(cx, cy, 120, GOLD, { kontur: 4 }); mv.kreis(cx, cy, 98, VIO, { kontur: 3 });
    mv.teil([[cx - 46, cy + 50], [cx + 46, cy + 50], [cx + 52, cy - 6], [cx + 28, cy - 50], [cx - 28, cy - 50], [cx - 52, cy - 6]], 0xf4f0e0, { kontur: 3.5, glatt: 1 }); for (const s of [-1, 1]) { mv.teil([[cx + s * 40, cy + 40], [cx + s * 92, cy + 70], [cx + s * 84, cy + 130], [cx + s * 66, cy + 78], [cx + s * 30, cy + 56]], GOLD, { kontur: 3.5, glatt: 1 }); mv.kreis(cx + s * 20, cy + 6, 12, 0x2c2030, { kontur: 0, n: 12 }); }
    for (let i = -2; i <= 2; i++) mv.flach(R(cx + i * 14 - 4, cy - 48, cx + i * 14 + 4, cy - 24), 0x2c2030); }
  mv.flach(R(BX0, 690, BX1, 712), GOLD); mv.wiege(null);
  const mp = sW.maler({ kontur: 5 }); mp.rechteck(BX0 - 60, WY, BX1 - BX0 + 120, 80, HOLZ, { schatten: 8 }); mp.rechteck(BX0 - 76, WY + 70, BX1 - BX0 + 152, 24, heller(HOLZ, 0.2), { kontur: 4 }); for (let x = BX0 - 20; x < BX1 + 60; x += 110) mp.flach(R(x, WY + 6, x + 5, WY + 68), dunkler(HOLZ, 0.35));
  // Trommel links auf der Bühne, Sake-Fässer rechts
  { const x = -150, y = WY + 40; mp.linie([[x - 70, y], [x - 30, y + 180]], 14, 0x3c2630); mp.linie([[x + 70, y], [x + 30, y + 180]], 14, 0x3c2630); mp.kreis(x, y + 250, 120, 0x8a2a2a, { kontur: 5, schatten: 10 }); mp.kreis(x, y + 250, 92, 0xf0e4c4, { kontur: 4 }); for (let a = 0; a < 12; a++) mp.kreis(x + Math.cos(a * 0.5236) * 106, y + 250 + Math.sin(a * 0.5236) * 106, 7, GOLD, { kontur: 2, n: 8 }); mp.linie([[x - 40, y + 250], [x, y + 290], [x + 40, y + 250], [x, y + 210], [x - 40, y + 250]], 6, 0x8a2a2a); }
  for (const [x, y] of loch ? [[1290, WY + 44], [1410, WY + 44], [1350, WY + 194]] : [[1400, WY + 44], [1520, WY + 44], [1460, WY + 194]]) { fass(mp, x, y, 130, 150, { holz: 0xe6d6a8, kontur: 4 }); mp.kreis(x, y + 76, 30, 0xc43a34, { kontur: 3, n: 14 }); }
  // Boden: Dielen
  const mB = sW.maler({ kontur: 0 }), VX = 540, VY = 1150, px = (x0, y) => VX + (x0 - VX) * (VY - y) / (VY - 560);
  mB.flach(R(X0, -700, X1, WY), 0xb06c40);
  for (let c = -22; c < 30; c++) { const a = c * 110; if (c % 2) mB.flach([[px(a, 560), 560], [px(a + 110, 560), 560], [px(a + 110, -600), -600], [px(a, -600), -600]], 0xa05e36); mB.flach([[px(a, 560) - 1.5, 560], [px(a, 560) + 1.5, 560], [px(a, -600) + 4, -600], [px(a, -600) - 4, -600]], 0x6e3c26);
    const y = 480 - ((c * 137) % 400 + 400) % 400; mB.flach([[px(a, y), y], [px(a + 110, y), y], [px(a + 110, y - 5), y - 5], [px(a, y - 5), y - 5]], 0x6e3c26); }
  mB.flach(R(X0, 520, X1, WY), 0x6e3c26, { alpha: 0.35 });
  if (brennt) for (const [x, w] of [[-250, 480], [1300, 480], [540, 380]]) mB.flach(ellipse(x, 470, w, 90, 0, 30), 0xffa040, { alpha: 0.14 });
  if (brennt) for (const [x, y, w] of [[260, 330, 150], [900, 250, 190], [-200, 180, 160]]) { mB.flach(ellipse(x, y, w, w * 0.22, 0, 22), 0x3c2018, { alpha: 0.4 }); mB.flach(ellipse(x, y, w * 0.6, w * 0.12, 0, 18), 0x24140f, { alpha: 0.4 }); }

  // ---- Lampionkette (pendelt)
  const sL = ort.schicht(30, 1), mlS = sL.maler({ kontur: 0 }); const seil = []; for (let i = 0; i <= 40; i++) { const x = X0 + (X1 - X0) * i / 40; seil.push([x, 1960 + 70 * Math.cos(((x + 160) / 250) * Math.PI)]); } mlS.linie(seil, 6, 0x2c2030);
  for (let i = 0; i < 11; i++) { const x = -960 + i * 250 + 125, k = sL.knoten(); k.position.set(x, 1890, 0); const mg = sL.maler({ eltern: k, kontur: 0 }), ml = sL.maler({ eltern: k, kontur: 4 }), f = [0xe84a3a, 0xf0a030, 0xe84a3a, 0xf4e2b0][i % 4];
    for (const [r, a] of [[150, 0.06], [115, 0.08], [86, 0.1]]) mg.flach(ellipse(0, -120, r, r, 0, 28), 0xffc060, { alpha: a });
    ml.flach(R(-2, -60, 2, 0), 0x2c2030); ml.rechteck(-26, -72, 52, 14, 0x2c2030, { kontur: 3 }); ml.kreis(0, -126, 62, f, { ry: 56, schatten: 8 }); for (const u of [-0.5, 0, 0.5]) ml.linie([[u * 62, -80], [u * 86, -126], [u * 62, -172]], 3, dunkler(f, 0.35)); ml.rechteck(-26, -194, 52, 14, 0x2c2030, { kontur: 3 }); ml.linie([[0, -194], [0, -236]], 5, GOLD);
    ort.jeBild((t) => { k.rotation.z = 0.08 * Math.sin(t * 1.4 + i * 1.3) + 0.03 * Math.sin(t * 3.1 + i); const p = 1 + 0.06 * Math.sin(t * 7 + i * 2); mg.mesh.scale.set(p, p, 1); }); }

  // ---- Säulen (Ebene 40) + Feuer am Wandfuß (Ebene 46)
  const ms = ort.schicht(40, 1).maler({ kontur: 5.5 });
  for (const x of [-80, 1250 - (loch ? 20 : 0)]) { ms.flach(ellipse(x + 24, 528, 120, 20, 0, 22), 0x3c2018, { alpha: 0.4 }); ms.rechteck(x - 58, 560, 116, 1600, 0xc8323a, { schatten: 18 }); ms.flach(R(x - 38, 570, x - 24, 2150), 0xe8605a); ms.rechteck(x - 78, 540, 156, 50, 0x3c2630, { schatten: 6 }); for (const y of [760, 1500, 2090]) ms.rechteck(x - 64, y, 128, 30, GOLD, { kontur: 4, schatten: 5 }); ms.rechteck(x - 86, 2130, 172, 50, 0x3c2630, { schatten: 6 }); }
  if (brennt) {
    const sF = ort.schicht(46, 1), r = zufall(5);
    rauch(ort, ort.schicht(44, 1), -330, 900, { n: 7, hoehe: 1300, dauer: 7, farbe: 0x6a5a6a, groesse: 3.2, drift: 160 });
    rauch(ort, ort.schicht(45, 1), 1420, 860, { n: 7, hoehe: 1300, dauer: 8, farbe: 0x7a6a72, groesse: 3, drift: -140 });
    const mt = sF.maler({ kontur: 4.5 }); for (const [x, w, a] of [[-330, 330, 0.3], [1420, 300, -0.25], [560, 200, 0.1]]) { mt.teil([[x - w / 2, WY - 20], [x + w / 2, WY - 10], [x + w / 2 - 20, WY + 30], [x - w / 2 + 14, WY + 24]], 0x2c1a1c, {}); mt.teil([[x - 20, WY], [x + 14, WY + 6], [x + 14 + a * 300, WY + 300], [x - 14 + a * 300, WY + 296]], 0x3c2420, {}); }
    [[-440, 600, 230], [-300, 570, 300], [-170, 590, 200], [1320, 580, 240], [1450, 570, 310], [1580, 600, 210], [170, 650, 120], [520, 650, 150], [-900, 580, 260], [1900, 580, 260]].forEach(([x, y, g], i) => flamme(ort, sF, x, y, g, i * 1.9 + 1, { scheinMass: 0.5 }));
    // brennender Schirm oben + Vorhangkante
    flamme(ort, sF, -360, 1330, 150, 21); flamme(ort, sF, -160, 1350, 110, 25); if (!loch) flamme(ort, sF, 1040, 1340, 130, 29);
    for (let i = 0; i < 30; i++) { const hinten = i < 20, mf = (hinten ? sF : ort.schicht(86, 1.1)).maler({ kontur: 0, ohneTon: true }); const g = 5 + r() * 6; mf.flach([[-g, 0], [0, g * 1.5], [g, 0], [0, -g * 1.5]], i % 3 ? 0xffc050 : 0xfff0a0);
      const x = X0 + 300 + r() * (X1 - X0 - 600), ph = r(), d = 3 + r() * 3, sw = 40 + r() * 60;
      ort.jeBild((t) => { const u = ((t / d + ph) % 1 + 1) % 1; mf.mesh.position.set(x + sw * Math.sin(u * 7 + i), 560 + u * 1700, 0); const s = Math.sin(Math.PI * u) ** 0.6 * (hinten ? 1 : 1.6); mf.mesh.scale.set(s, s, 1); mf.mesh.rotation.z = t * 3 + i; }); }
  }
  // umgekippte Tischchen + Schalen am Wandfuß
  const mT = ort.schicht(47, 1).maler({ kontur: 4.5 });
  for (const [x, rot] of [[1180, 0.5], [-330, -0.35]]) { const c = Math.cos(rot), s = Math.sin(rot), P = (a, bq) => [x + a * c - bq * s, 520 + a * s + bq * c + 40]; mT.teil([P(-90, 60), P(90, 60), P(90, 80), P(-90, 80)], 0x2c2030, {}); for (const u of [-70, 70]) mT.teil([P(u - 8, 0), P(u + 8, 0), P(u + 8, 60), P(u - 8, 60)], 0xc03a3a, { kontur: 3.5 }); mT.kreis(x + 130 * (rot > 0 ? 1 : -1), 520, 26, 0xf4f0e0, { ry: 10, kontur: 3, n: 14 }); }
  if (loch) { const r = zufall(17); for (let i = 0; i < 9; i++) { const x = 690 + r() * 400, w = 60 + r() * 80; mT.teil([[x, 530 + r() * 30], [x + w, 540 + r() * 40], [x + w - 10, 566 + r() * 40], [x + 6, 556]], [HOLZ, LACK, 0x3c2630][i % 3], {}); } for (let i = 0; i < 4; i++) stein(mT, 730 + r() * 320, 520 + r() * 30, 50 + r() * 40, 34 + r() * 20, 0x8a7a86, { seed: i + 3 }); }

  // ---- Vordergrund
  const sV = ort.schicht(84, 1.12), mvg = sV.maler({ kontur: 6 });
  for (const [x, a] of [[-330, 0.22], [1410, -0.2]]) { mvg.teil([[x - 420, -40], [x + 380, 60], [x + 370, 150], [x - 430, 50]].map(([px_, py]) => [x + (px_ - x) * Math.cos(a) - py * Math.sin(a), 60 + (px_ - x) * Math.sin(a) + py * Math.cos(a)]), 0x2c1a1c, {}); }
  mvg.rechteck(X0 - 200, -700, X1 - X0 + 400, 640, 0x2c1a1c, { kontur: 0 });
  if (brennt) [[-60, 50, 300], [120, 20, 210], [970, 30, 230], [1140, 60, 320], [-420, 60, 300], [1500, 60, 300], [-800, 60, 300], [1800, 60, 300]].forEach(([x, y, g], i) => flamme(ort, sV, x, y, g, i * 2.3 + 40, { schein: false }));

  return ort.fertig({ mitte: [540, 420], links: [240, 420], rechts: [840, 420], gegner: [860, 420], buehne: [340, 654], loch: [875, 1180], vorhang: [340, 1150], trommel: [-150, 850] }, { massstab: 0.5 });
}
