// onigashima.js – Onigashima (N-Szenen): Nachtblau, Mondweiß, Schädel-Grau, Blitz-Violett. Neu gebaut, boden = 400, 3400 breit.
// opt.teil: 'dach' (Standard: Schädel-Dach von hinten, Hörner, Loch zum Aufsteigen, Dachkante für den Sturz)
//           'himmel' (Wolkenmeer in 3 Tiefen, Gewitter, Wolken zum Draufspringen/Seilspringen, Insel unten klein)
//           'weit'   (Onigashima von weitem als Schädel-Insel auf dem Wolkenmeer, Krater seitlich, Banner, Blitze)
// opt.hell: 0..1 oder [t0,t1] – Gear 5: Himmel wird heller und wärmer (Weiß-Gold), Blitze weich, Wolken weiß (Standard 0)
// opt.takt: Trommel-Takt in Hz (Standard 1.2): Staub und Splitter springen im Takt
// Anker: mitte [540,400]; dach: loch [1500,480], dachkante [-500,400], krater [2300,400], horn1 [200,1500], horn2 [1100,1500], schaedel [900,1100];
//        himmel: wolke [540,400] (Ruffy steht auf Wolke), insel [1500,300], tief [540,-400];  weit: schaedel [1500,900], krater [2200,700].
// Bewegung je Ansicht ≥ 4: Gewitterwolken ziehen, Blitze zucken (Bildschleier), Wolkenmeer in 3 Tiefen fährt, Banner flattern, Splitter und Staub im Takt, Rauch/Glut aus Kratern.
import { Ort, himmel, wolkenZug, berge, huegel, fahne, voegel, rauch, wellen, stein, dunkler, heller, mische, zufall, R, wind, klumpen, blattForm } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { blendMat, schleier, bildSchleier, flocken, lichtStrahlen, mod, k01, sm } from './o4_bau.js';

const NACHT = [0x2a2a58, 0x20224a, 0x181a3c, 0x121430, 0x0c0e24], MORGEN = [0xfff0d0, 0xffe0b0, 0xf8d098, 0xe8c0b0, 0xc8b8d8];
const SCHAEDEL = 0xb8b8c8, SCHAEDELD = 0x8a8aa0, KNOCHEN = 0xe4e0d4, BLITZ = 0xb890ff;

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'dach';
  const ort = new Ort(b, { breite: 3400, hoehe: 3600, boden: 400 }), rz = zufall(50);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 400;
  const hellFn = (t) => (Array.isArray(opt.hell) ? sm(opt.hell[0], opt.hell[1], t) : +(opt.hell ?? 0));
  const takt = opt.takt ?? 1.2;
  // ---- Himmel (Nacht → warmes Weiß bei hell) ----
  const s0 = ort.schicht(0, 0.04), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 400, X1 + 400, teil === 'himmel' ? -2200 : 300, 3600, NACHT);
  { const sH = ort.schicht(1, 0.04), mH = sH.maler({ kontur: 0, ohneTon: true }), bm = blendMat(ort, (t) => hellFn(t)); bm.maler(mH); himmel(mH, X0 - 400, X1 + 400, teil === 'himmel' ? -2200 : 300, 3600, MORGEN); }
  // Mond, Sterne
  const sM = ort.schicht(2, 0.05), mM = sM.maler({ kontur: 0, ohneTon: true }), MXp = 2200, MYp = 2500;
  mM.flach(ellipse(MXp, MYp, 280, 280, 0, 40), 0xe8ecfa, { alpha: 0.12 }); mM.flach(ellipse(MXp, MYp, 170, 170, 0, 40), 0xf4f4fa, { alpha: 0.5 }); mM.flach(ellipse(MXp, MYp, 120, 120, 0, 40), 0xf8f8fc);
  mM.flach(ellipse(MXp - 30, MYp + 20, 30, 24, 0, 14), 0xd8dcea); mM.flach(ellipse(MXp + 40, MYp - 36, 18, 14, 0, 12), 0xd8dcea);
  { const r = zufall(7); const bm = blendMat(ort, (t) => 1 - hellFn(t)); const mS = sM.maler({ kontur: 0, ohneTon: true }); bm.maler(mS); for (let i = 0; i < 90; i++) mS.flach(ellipse(X0 + r() * (X1 - X0), 1500 + r() * 2000, 4 + r() * 4, 4 + r() * 4, 0, 6), 0xffffff, { alpha: 0.9 }); }
  // Gewitterwolken (groß, dunkel, ziehen)
  const dunkelW = { farbe: 0x3e3a6a, schattenFarbe: 0x28244c, kontur: 3 };
  wolkenZug(ort, ort.schicht(3, 0.1), [{ x: -700, y: 2000, b: 1100, h: 260, v: 14, seed: 3 }, { x: 800, y: 2300, b: 1300, h: 300, v: 10, seed: 6 }, { x: 1900, y: 1900, b: 1000, h: 240, v: 16, seed: 8 }, { x: 300, y: 1550, b: 900, h: 200, v: 20, seed: 12 }], dunkelW);
  { const sW = ort.schicht(4, 0.1), bm = blendMat(ort, (t) => hellFn(t)); const mw = sW.maler({ kontur: 0, ohneTon: true }); bm.maler(mw); mw.flach(R(X0, 1900, X1, 3600), 0xfff4e0, { alpha: 0.4 }); }
  // Blitze (zucken in unregelmäßigen Abständen; ganzer Himmel, nie ganz weiß)
  const blitzT = (t, seed) => { const u = mod(t * 0.37 + seed, 1); return u < 0.04 ? 1 : u < 0.09 ? 0.35 * (1 - (u - 0.04) / 0.05) : (mod(t * 0.9 + seed * 3, 1) < 0.02 ? 0.5 : 0); };
  {
    const sB = ort.schicht(5, 0.12), mB = sB.maler({ kontur: 0, ohneTon: true });
    for (const [x, y, sd, w] of [[600, 2300, 1, 18], [1700, 2200, 2, 14], [2600, 2350, 3, 16], [-300, 2000, 4, 12]]) {
      const pl = [[x, y]]; const r = zufall(sd * 11); let cx = x, cy = y; for (let i = 0; i < 9; i++) { cx += (r() - 0.5) * 220; cy -= 160 + r() * 120; pl.push([cx, cy]); }
      const bm = blendMat(ort, (t) => blitzT(t, sd * 0.31) * (1 - hellFn(t) * 0.7)); bm.maler(mB);
      const mm = sB.maler({ kontur: 0, ohneTon: true }); bm.maler(mm); mm.linie(pl, [w, w * 0.4], 0xe8d8ff); mm.linie(pl, [w * 2.6, w], BLITZ, { alpha: 0.4 });
    }
    bildSchleier(ort, 0xb090ff, (t) => 0.12 * (blitzT(t, 0.31) + blitzT(t, 0.62)) * (1 - hellFn(t)), { alpha: 1, ebene: 88 });
  }
  voegel(ort, ort.schicht(6, 0.14), { n: 5, y0: 2000, y1: 2800, groesse: 36, v: 60, farbe: 0x14142a, spitze: 0x0a0a18, kontur: 2, seed: 4 });

  // ---- Wolkenmeer in 3 Tiefen (alle teils) ----
  const meer = (ebene, par, y, hoehe, farbe, hellFarbe, v, seed) => {
    const s = ort.schicht(ebene, par), m = s.maler({ kontur: 3, dunst: [0x2a2a58, 0.2] }), r = zufall(seed);
    m.rechteck(X0 - 400, y - 1800, X1 - X0 + 800, 1800, farbe, { kontur: 0 });
    const bms = blendMat(ort, (t) => hellFn(t)), mh = s.maler({ kontur: 0, ohneTon: true }); bms.maler(mh); mh.flach(R(X0 - 400, y - 1800, X1 + 400, y + hoehe + 40), hellFarbe, { alpha: 0.9 });
    const kl = []; for (let i = 0; i < 22; i++) kl.push([X0 + i * 190 + r() * 100, y + 10 + r() * hoehe * 0.4, 150 + r() * 160, hoehe * (0.5 + r() * 0.6)]);
    s.maler({ kontur: 3, dunst: [0x2a2a58, 0.2] }); klumpen(m, kl, farbe, { kontur: 3, schatten: 10, schattenFarbe: dunkler(farbe, 0.14), schraffur: false });
    const bm = blendMat(ort, (t) => hellFn(t)), mk = s.maler({ kontur: 3, ohneTon: true }); bm.maler(mk); klumpen(mk, kl, hellFarbe, { kontur: 3, schatten: 0, schraffur: false });
    // fahren: Gruppe verschiebt sich (Wiederholung: Klumpen 190 breit × 22) – zur Sicherheit weich wogen
    m.wiege((x, yy) => [10 + par * 20, 0, x * 0.004, 0.4 + v]);
    return s;
  };
  if (teil !== 'himmel') meer(9, 0.3, 560, 240, 0x3a3a70, 0xffe8c8, 0.15, 3);
  meer(12, 0.5, teil === 'himmel' ? 700 : 470, 260, 0x464480, 0xfff0d8, 0.2, 5);
  meer(16, 0.75, teil === 'himmel' ? 420 : 380, 280, 0x56508c, 0xfff8e8, 0.3, 7);

  if (teil === 'weit') return weit(ort, b, { X0, X1, BO, rz, hellFn, takt });
  if (teil === 'himmel') return himmelTeil(ort, b, { X0, X1, BO, rz, hellFn, takt });
  return dach(ort, b, { X0, X1, BO, rz, hellFn, takt });
}

/** Schädel (von hinten/vorn): Kuppel, Augenhöhlen, Zähne, Hörner. Mal-Funktion in lokalen Koordinaten (0,0 = Mitte unten). */
function schaedel(m, s, cx, cy, br, ho, o = {}) {
  const kw = o.kontur ?? 4;
  m.teil([[cx - br * 0.5, cy], [cx - br * 0.55, cy + ho * 0.35], [cx - br * 0.45, cy + ho * 0.75], [cx - br * 0.2, cy + ho * 0.97], [cx + br * 0.2, cy + ho * 0.97], [cx + br * 0.45, cy + ho * 0.75], [cx + br * 0.55, cy + ho * 0.35], [cx + br * 0.5, cy]], SCHAEDEL, { kontur: kw, glatt: 1, schatten: br * 0.03, schraffur: false });
  for (const sg of [-1, 1]) {
    m.teil(ellipse(cx + sg * br * 0.22, cy + ho * 0.5, br * 0.12, ho * 0.14, 0, 20), 0x1a1830, { kontur: kw * 0.8 });
    const pl = []; for (let i = 0; i <= 8; i++) { const a = i / 8; pl.push([cx + sg * (br * 0.4 + a * br * 0.2), cy + ho * (0.85 + a * 0.5 + 0.1 * Math.sin(a * 3))]); }
    m.teil([[cx + sg * br * 0.35, cy + ho * 0.85], [cx + sg * br * 0.5, cy + ho * 1.4], [cx + sg * br * 0.65, cy + ho * 1.55], [cx + sg * br * 0.52, cy + ho * 0.78]], KNOCHEN, { kontur: kw, glatt: 1, schatten: 6, schraffur: false });           // Horn
  }
  m.teil([[cx - br * 0.06, cy + ho * 0.4], [cx + br * 0.06, cy + ho * 0.4], [cx, cy + ho * 0.28]], 0x1a1830, { kontur: kw * 0.6 });
  m.teil([[cx - br * 0.36, cy + ho * 0.2], [cx + br * 0.36, cy + ho * 0.2], [cx + br * 0.3, cy], [cx - br * 0.3, cy]], KNOCHEN, { kontur: kw, schatten: 4, schraffur: false });
  for (let i = 1; i < 8; i++) m.linie([[cx - br * 0.36 + i * br * 0.09, cy + ho * 0.2], [cx - br * 0.36 + i * br * 0.09, cy]], kw * 0.7, SCHAEDELD);
}

// ===================================================== DACH (von hinten) =====================================================
function dach(ort, b, c) {
  const { X0, X1, BO, rz, hellFn, takt } = c;
  // fern: Insel mit Schädelaufbau + Banner
  const s1 = ort.schicht(20, 0.6), m1 = s1.maler({ kontur: 3.5, dunst: [0x2a2a58, 0.3] });
  for (let i = 0; i < 5; i++) { const x = X0 + 200 + i * 800 + rz() * 200; m1.teil([[x - 260, 300], [x - 200, 700 + rz() * 300], [x - 60, 1000 + rz() * 400], [x + 80, 900 + rz() * 300], [x + 220, 600], [x + 280, 300]], 0x4a4a68, { kontur: 3.5, glatt: 1, schatten: 18, schraffur: true }); }
  for (const x of [-200, 900, 2200]) { m1.linie([[x, 300], [x, 1300]], 14, 0x1a1830); fahne(m1, x + 7, 1300, 280, 160, [0x3a2a5a, 0x7a2a3a][x < 800 ? 0 : 1], { kontur: 3.5, amp: 18, freq: 2.4 }); }
  // Dachfläche: Kuppel-Schädeldach – Knochenplatten, Nähte, Schuppen, Hörner
  const sD = ort.schicht(30, 1), mD = sD.maler({ kontur: 4.5 });
  mD.teil([[X0, -1400], [X0, BO + 40], [X1, BO + 40], [X1, -1400]], SCHAEDEL, { kontur: 4.5, schatten: 20, schraffur: false });
  for (let j = 0; j < 6; j++) { const y = BO - j * (60 + j * 24); mD.linie([[X0, y + 30], [X1, y]], 3, SCHAEDELD); for (let x = X0 + ((j * 113) % 220); x < X1; x += 220 + j * 30) mD.linie([[x, y + 20], [x + 14, y - 70 - j * 10]], 3, SCHAEDELD); }
  for (let i = 0; i < 40; i++) mD.flach(ellipse(X0 + rz() * (X1 - X0), -900 + rz() * 1200, 26 + rz() * 34, 8 + rz() * 8, 0, 10), i % 2 ? 0xa4a4b8 : 0xc8c8d6, { art: 2 });
  for (const [x, w, h, rot] of [[200, 230, 1000, -0.1], [1150, 260, 1150, 0.08]]) {                                              // Hörner (groß)
    mD.teil([[x - w / 2, BO + 30], [x + w / 2, BO + 30], [x + w * 0.32, BO + h * 0.5], [x + w * 0.1 + rot * 300, BO + h]], KNOCHEN, { kontur: 4.5, glatt: 1, schatten: 14, schraffur: false });
    for (let k = 1; k < 6; k++) mD.linie([[x - w * (0.5 - k * 0.04), BO + 30 + k * h * 0.12], [x + w * (0.5 - k * 0.06), BO + 40 + k * h * 0.12]], 3, 0xb8b4a4);
    mD.teil([[x - w * 0.9, BO + 20], [x + w * 0.9, BO + 20], [x + w * 0.6, BO + 80], [x - w * 0.6, BO + 80]], SCHAEDELD, { kontur: 4.5, schatten: 6, schraffur: false });
  }
  // Loch zum Aufsteigen (anker loch): dunkles Oval mit Rand und aufsteigendem Leuchten
  const LX = 1650, LY = BO + 10;
  mD.teil(ellipse(LX, LY + 40, 280, 80, 0, 30), 0x1a1830, { kontur: 4.5, schatten: 0, schraffur: false });
  mD.teil(ellipse(LX, LY + 52, 230, 54, 0, 30), 0x0c0a1c, { kontur: 0 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; mD.teil([[LX + Math.cos(a) * 280 - 14, LY + 40 + Math.sin(a) * 80], [LX + Math.cos(a) * 320, LY + 40 + Math.sin(a) * 94 + 24], [LX + Math.cos(a) * 280 + 14, LY + 40 + Math.sin(a) * 80]], SCHAEDELD, { kontur: 3.5 }); }
  { const sG = ort.schicht(31, 1), bm = blendMat(ort, (t) => 0.6 + 0.2 * Math.sin(t * 3)), mg = sG.maler({ kontur: 0, ohneTon: true }); bm.maler(mg); mg.flach(ellipse(LX, LY + 70, 360, 120, 0, 28), 0xff9a60, { alpha: 0.3 }); mg.flach([[LX - 200, LY + 60], [LX + 200, LY + 60], [LX + 90, LY + 900], [LX - 90, LY + 900]], 0xffb070, { alpha: 0.12 }); }
  flocken(ort, ort.schicht(60, 1), { n: 22, bereich: [LX - 300, LY, LX + 300, LY + 1100], v: 20, fall: -90, groesse: 7, farbe: 0xffa860, form: 'funke', seed: 9, schwank: 40, k: () => 0.9 });
  // Dachkante links (Sturz): abgebrochen, Kante mit Rissen; dahinter Abgrund → Wolkenmeer
  const sK = ort.schicht(32, 1), mK = sK.maler({ kontur: 4.5 });
  mK.teil([[X0, -1400], [X0, BO + 40], [-420, BO + 40], [-480, BO - 40], [-560, BO + 10], [-620, BO - 90], [-700, BO - 20], [-760, BO - 200], [-800, -1400]], SCHAEDELD, { kontur: 4.5, schatten: 10, schraffur: false });
  mK.rechteck(X0, -1400, 10, 1, SCHAEDELD, { kontur: 0 });
  for (let k = 0; k < 7; k++) mK.linie([[-460 - k * 40, BO + 30], [-500 - k * 40, BO - 90 - k * 40]], 3, 0x555570);
  // Risse + Schutt im Takt (Trommel)
  const sSt = ort.schicht(34, 1), mSt = sSt.maler({ kontur: 3 });
  for (let i = 0; i < 9; i++) stein(mSt, 100 + i * 300 + rz() * 80, BO - 20 - rz() * 120, 40 + rz() * 60, 26 + rz() * 40, [0x8a8aa0, 0xa0a0b4][i % 2], { kontur: 3 });
  const sp = []; for (let i = 0; i < 14; i++) { const mg = sSt.maler({ kontur: 2.5 }); mg.teil([[-8, -6], [10, -4], [4, 10]], 0xa0a0b4, { kontur: 2.5 }); sp.push({ k: mg.mesh, x: 100 + rz() * 1800, ph: rz(), v: 40 + rz() * 90 }); }
  const sSt2 = sSt; void sSt2;
  ort.jeBild((t) => { const imp = Math.pow(Math.max(0, Math.cos(t * takt * 6.283)), 8); for (const q of sp) { const u = mod(t * takt + q.ph, 1); q.k.position.set(q.x, BO + 30 + 160 * Math.sin(Math.PI * u) * (0.3 + imp), 0); q.k.rotation.z = u * 7; q.k.scale.setScalar(0.4 + 0.9 * Math.sin(Math.PI * u)); } });
  // Krater seitlich (rechts): Rauch + Glut
  const sKr = ort.schicht(28, 0.9), mKr = sKr.maler({ kontur: 4 });
  mKr.teil([[2000, 300], [2150, 700], [2250, 780], [2450, 780], [2600, 700], [2700, 300]], 0x6a6a88, { kontur: 4, glatt: 1, schatten: 14, schraffur: true });
  mKr.teil(ellipse(2350, 780, 120, 30, 0, 24), 0xff6a3a, { kontur: 3.5 });
  rauch(ort, ort.schicht(29, 0.9), 2350, 800, { n: 6, groesse: 2.6, farbe: 0x5a5a78, hoehe: 1100, dauer: 8, drift: -120 });
  flocken(ort, ort.schicht(61, 0.9), { n: 20, bereich: [2200, 780, 2500, 1700], v: 24, fall: -80, groesse: 6, farbe: 0xff9a50, form: 'funke', seed: 12, schwank: 50, k: () => 0.9 });
  // Staub über dem Dach im Trommel-Takt
  { const sP = ort.schicht(62, 1), bm = blendMat(ort, (t) => 0.08 + 0.18 * Math.pow(Math.max(0, Math.cos(t * takt * 6.283)), 8)), mp = sP.maler({ kontur: 0, ohneTon: true }); bm.maler(mp); mp.flach(R(X0, BO - 200, X1, BO + 220), 0xd8d8f0, { alpha: 0.7 }); }
  // Banner (Kaido: dunkelviolett mit Drachen-Zeichen als Raute) an Masten auf dem Dach
  for (const x of [-100, 2050]) { const mk = sSt.maler({ kontur: 4 }); mk.linie([[x, BO + 20], [x, BO + 900]], 18, 0x1a1830); const wf = fahne(mk, x + 9, BO + 900, 360, 220, 0x5a2a6a, { kontur: 4, amp: 22, freq: 2.2 }); mk.wiege(wf); mk.teil([[x + 190, BO + 800], [x + 260, BO + 700], [x + 330, BO + 800], [x + 260, BO + 880]], 0xe8d8a8, { kontur: 3 }); mk.wiege(null); }
  return ort.fertig({ mitte: [540, BO], links: [200, BO], rechts: [900, BO], loch: [LX, LY + 60], dachkante: [-500, BO], krater: [2350, 780], horn1: [200, BO + 1000], horn2: [1150, BO + 1150], schaedel: [900, 1100] });
}

// ===================================================== HIMMEL =====================================================
function himmelTeil(ort, b, c) {
  const { X0, X1, BO, rz, hellFn, takt } = c;
  // Insel tief unten (klein), Strahlen aus Wolken, Wolken zum Draufsteigen
  const sI = ort.schicht(14, 0.25), mI = sI.maler({ kontur: 3.5, dunst: [0x2a2a58, 0.35] });
  mI.teil([[1100, -600], [1250, -300], [1500, -200], [1800, -300], [1900, -600]], 0x4a4a68, { kontur: 3.5, glatt: 1 });
  schaedel(mI, sI, 1500, -300, 300, 260, { kontur: 3.5 });
  for (const [x, y, w] of [[1200, -300, 90], [1800, -300, 90]]) mI.linie([[x, y], [x, y + 200]], 10, 0x1a1830), fahne(mI, x + 5, y + 200, w, 50, 0x5a2a6a, { kontur: 3, amp: 10, freq: 2.6 });
  lichtStrahlen(ort, ort.schicht(18, 0.5), { n: 5, yOben: 3000, yUnten: 200, farbe: 0xd8c8ff, alpha: 0.08, breite: 320, neig: 0.2, seed: 4 });
  // Wolken zum Draufstehen (mehrere, schweben, wogen)
  const sW = ort.schicht(40, 1);
  const wolke = (x, y, w, seed, farbe) => { const k = sW.knoten(), m = sW.maler({ kontur: 4.5, eltern: k }), r = zufall(seed); const kl = []; for (let i = 0; i < 7; i++) kl.push([-w / 2 + (i / 6) * w, 20 + Math.sin(i * 1.7) * 18, w * 0.18 + r() * w * 0.06, 40 + r() * 50]); klumpen(m, kl, farbe, { kontur: 4.5, schatten: 10, schattenFarbe: dunkler(farbe, 0.14), schraffur: false }); m.teil(ellipse(0, -10, w * 0.5, 40, 0, 24), farbe, { kontur: 0 }); k.position.set(x, y, 0); return k; };
  const hf = hellFn(0) > 0.5, cw = (d, h) => (hf ? h : d);
  const w1 = wolke(540, BO - 30, 900, 3, cw(0x5a5694, 0xfff4e4)), w2 = wolke(1700, BO + 360, 700, 5, cw(0x6a66a4, 0xffffff)), w3 = wolke(-500, BO + 600, 760, 7, cw(0x4e4a88, 0xfdeedc)), w4 = wolke(2500, BO + 900, 640, 9, cw(0x5e5a9a, 0xfff8ee));
  { const bm = blendMat(ort, (t) => hellFn(t)); for (const [k, x, y, w, sd] of [[w1, 540, BO - 30, 900, 3], [w2, 1700, BO + 360, 700, 5]]) { void k; void x; void y; void w; void sd; } void bm; }
  ort.jeBild((t) => { w1.position.y = BO - 30 + Math.sin(t * 0.8) * 8; w2.position.y = BO + 360 + Math.sin(t * 0.7 + 1) * 12; w3.position.y = BO + 600 + Math.sin(t * 0.6 + 2) * 12; w4.position.y = BO + 900 + Math.sin(t * 0.9 + 3) * 14; w2.position.x = 1700 + Math.sin(t * 0.3) * 40; w3.position.x = -500 + Math.sin(t * 0.25 + 1) * 40; });
  flocken(ort, ort.schicht(60, 1), { n: 30, bereich: [X0, -600, X1, 3000], v: 60, fall: -10, groesse: 8, farbe: 0xe8e4ff, seed: 21, schwank: 50, k: () => 0.7 });
  flocken(ort, ort.schicht(61, 1), { n: 18, bereich: [X0, -600, X1, 3000], v: 40, fall: 0, groesse: 10, farbe: 0xffd890, form: 'funke', seed: 22, schwank: 80, k: (t) => 0.2 + 0.7 * hellFn(t) });
  return ort.fertig({ mitte: [540, BO], wolke: [540, BO + 10], insel: [1500, -250], tief: [540, -400], wolke2: [1700, BO + 380], wolke3: [-500, BO + 620] });
}

// ===================================================== WEIT (Schädel-Insel auf dem Wolkenmeer) =====================================================
function weit(ort, b, c) {
  const { X0, X1, BO, rz, hellFn, takt } = c;
  const sS = ort.schicht(22, 0.65), mS = sS.maler({ kontur: 4, dunst: [0x2a2a58, 0.2] }), SX = 1500;
  mS.teil([[SX - 1100, 300], [SX - 900, 760], [SX - 520, 1000], [SX + 520, 1000], [SX + 900, 760], [SX + 1100, 300]], 0x4e4e70, { kontur: 4, glatt: 1, schatten: 24, schraffur: true });
  for (let i = 0; i < 6; i++) { const x = SX - 800 + i * 320; mS.teil([[x - 80, 760], [x - 60, 900], [x + 60, 900], [x + 80, 760]], 0x6a6a88, { kontur: 3.5, schatten: 6 }); mS.rechteck(x - 18, 820, 36, 44, 0xffc070, { kontur: 2.5 }); }
  schaedel(mS, sS, SX, 900, 1500, 1000, { kontur: 4.5 });
  // Fenster glühen, Rauch/Glut aus Kratern
  { const bm = blendMat(ort, (t) => 0.6 + 0.3 * Math.sin(t * 2.3)), mg = sS.maler({ kontur: 0, ohneTon: true }); bm.maler(mg); mg.flach(ellipse(SX - 330, 1400, 120, 90, 0, 20), 0xff8a50, { alpha: 0.55 }); mg.flach(ellipse(SX + 330, 1400, 120, 90, 0, 20), 0xff8a50, { alpha: 0.55 }); }
  rauch(ort, ort.schicht(23, 0.65), SX - 700, 800, { n: 5, groesse: 2.4, farbe: 0x5a5a78, hoehe: 1000, dauer: 9, drift: -140 });
  rauch(ort, ort.schicht(23, 0.65), SX + 700, 800, { n: 5, groesse: 2.4, farbe: 0x5a5a78, hoehe: 1000, dauer: 9, drift: 140 });
  flocken(ort, ort.schicht(61, 0.65), { n: 24, bereich: [SX - 900, 780, SX + 900, 1900], v: 24, fall: -80, groesse: 6, farbe: 0xff9a50, form: 'funke', seed: 14, schwank: 50, k: () => 0.9 });
  const sB = ort.schicht(26, 0.8), mB = sB.maler({ kontur: 4 });
  for (const x of [SX - 1000, SX + 1000]) { mB.linie([[x, 400], [x, 1500]], 18, 0x1a1830); const wf = fahne(mB, x + 9, 1500, 300, 190, 0x5a2a6a, { kontur: 4, amp: 22, freq: 2.2 }); mB.wiege(wf); mB.teil([[x + 150, 1400], [x + 210, 1310], [x + 270, 1400], [x + 210, 1470]], 0xe8d8a8, { kontur: 3 }); mB.wiege(null); }
  // Staub und Splitter im Takt
  { const sP = ort.schicht(62, 1), bm = blendMat(ort, (t) => 0.1 + 0.2 * Math.pow(Math.max(0, Math.cos(t * takt * 6.283)), 8)), mp = sP.maler({ kontur: 0, ohneTon: true }); bm.maler(mp); mp.flach(R(X0, 380, X1, 700), 0xd8d8f0, { alpha: 0.5 }); }
  return ort.fertig({ mitte: [540, BO], schaedel: [SX, 900], krater: [SX + 700, 800], links: [-300, BO], rechts: [2300, BO] });
}
