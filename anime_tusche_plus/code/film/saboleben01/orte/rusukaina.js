// rusukaina.js – Trainingsinsel Rusukaina (K02/K03): rauchender Vulkan, Dschungel, Felsplatte, Riesentiere. Jahreszeiten wechseln, Moos wächst, Hut liegt auf dem Felsen.
// Grundlage t3_rusukaina.js, neu gemalt und ausgebaut. boden = 400, Ort 3400 breit (x −1160 … 2240), Standplätze Maßstab 0,4–0,5.
// Optionen:  jahreszeit: 'klar' (Standard, Morgen/roter Himmel) | 'regen' | 'hitze' | 'schnee'  (fester Zustand)
//            wechsel: [t0, dauerJe]  Zeitraffer ab t0 (Filmzeit): Regen → Hitze → Schnee → klar, je dauerJe Sekunden (überschreibt jahreszeit)
//            moos: 0…1 (fest) oder [t0, t1] (wächst im Zeitraffer)   ·   morgen: true = kühler, klarer Morgenhimmel (K03)
// Anker (Weltpunkte, y = Standhöhe): mitte [540,400], links [200,400], rechts [900,400], lichtung [620,400], fels (Oberseite des Hut-Felsens, flach, Hut liegt dort),
//   hut = fels, felsLinks/felsRechts (Standplatz links/rechts vom Felsen), baum [x, 400] (Baum mit Größenstrich), kerbe1, kerbe2 (Höhen der zwei Kerben),
//   elefant [1500,400] (Standplatz des Riesen-Elefanten, Kopfhöhe ≈ 900), vulkan [1130, 1330], monsterWeit (fernes Riesentier, weit im Hintergrund)
// Bewegung: Vulkanrauch, Glutfunken steigen, Lava pulsiert, Riesen-Elefant stapft weit hinten, Riesenvögel kreuzen, Dschungel und Farne wiegen, Wolken ziehen,
//   Wetter (Regen, Hitzeflimmern, Schnee) blendet weich um, Moos wächst, Lichtflecken/Nebel treiben, Äffchen schaukeln in den Ästen.
import { Ort, himmel, wolkenZug, huegel, baum, bueschel, stein, rauch, treiben, klumpen, berge, regen, voegel, wellen, blattForm, dunkler, heller, mische, zufall, R, wind } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { blendMat, schleier, bildSchleier, flocken, mod, k01, sm } from './o4_bau.js';

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 3400, hoehe: 3000, boden: 400 }), rz = zufall(24);
  const X0 = ort.x0 - 400, X1 = ort.x1 + 400, BO = 400;
  const morgen = !!opt.morgen;
  // ---------- Zustand der Jahreszeit (nur aus t) ----------
  const fest = { klar: [1, 0, 0, 0], regen: [0, 1, 0, 0], hitze: [0, 0, 1, 0], schnee: [0, 0, 0, 1] }[opt.jahreszeit ?? 'klar'] ?? [1, 0, 0, 0];
  const zustand = (t) => {                                    // [klar, regen, hitze, schnee]
    if (!opt.wechsel) return fest;
    const [t0, dj] = opt.wechsel, s = (t - t0) / dj;
    if (s < 0) return [0, 1, 0, 0];                           // vor dem Zeitraffer: Regen
    const f = (c, w = 0.5) => sm(0, 1, 1 - Math.abs(s - c) / w);
    const r = f(0), h = f(1), sn = f(2), kl = s > 2 ? sm(2.2, 3, s) : 0;
    return [kl, r + (s < 0 ? 1 : 0), h, sn];
  };
  const Kreg = (t) => zustand(t)[1], Khit = (t) => zustand(t)[2], Ksch = (t) => zustand(t)[3];
  const moosK = (t) => (Array.isArray(opt.moos) ? sm(opt.moos[0], opt.moos[1], t) : (opt.moos ?? 0));

  // ---------- Himmel ----------
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 300, X1 + 300, 480, 3000, morgen ? [0xf0b078, 0xe48e6a, 0xb86a72, 0x80588a, 0x4e4478] : [0xe89460, 0xcc7458, 0xa05a62, 0x70466a, 0x45345e]);
  const sonne = s0.knoten(); sonne.position.set(-150, 1380, 0);
  const ms = s0.maler({ kontur: 0, eltern: sonne });
  ms.flach(ellipse(0, 0, 250, 250, 0, 40), 0xffe0a0, { alpha: 0.18 }); ms.flach(ellipse(0, 0, 190, 190, 0, 40), 0xffe0a0, { alpha: 0.24 }); ms.flach(ellipse(0, 0, 140, 140, 0, 40), 0xf6d9a0);
  ort.jeBild((t) => { const g = 1 + 0.35 * Khit(t); sonne.scale.set(g, g, 1); });
  // Wolken (immer da, ziehen)
  wolkenZug(ort, ort.schicht(3, 0.1), [{ x: 100, y: 1850, b: 640, h: 70, v: 12, seed: 2 }, { x: 1300, y: 1640, b: 720, h: 84, v: 9, seed: 6 }, { x: 2000, y: 2100, b: 600, h: 66, v: 14, seed: 4 }, { x: -700, y: 1560, b: 560, h: 64, v: 10, seed: 8 }], { farbe: morgen ? 0xc88a88 : 0x9a5c70, schattenFarbe: 0x6c4264, kontur: 2.5 });
  // Wetterdecken: Regenwolken-Decke und Schnee-Decke (weicher Wechsel)
  const sw = ort.schicht(4, 0.08);
  const decke = (hoehe, f1, f2, fn) => {
    const bm = blendMat(ort, fn), m = sw.maler({ kontur: 0, ohneTon: true }); bm.maler(m);
    m.flach(R(X0 - 300, hoehe, X1 + 300, hoehe + 2600), f1);
    const ks = []; for (let x = X0 - 200; x < X1 + 300; x += 210) ks.push([x, hoehe + 6 + 40 * Math.sin(x * 0.011) + rz() * 40, 150 + rz() * 70, 90 + rz() * 40]);
    klumpen(m, ks, f1, { kontur: 0, schatten: 22, schattenFarbe: f2, schraffur: false });
  };
  decke(720, 0x70687e, 0x4c4660, (t) => Kreg(t) * 0.96);
  decke(900, 0xc8c4d4, 0x9a96b0, (t) => Ksch(t) * 0.94);
  // Hitze: orangefarbener Dunst
  bildSchleier(ort, 0xff9a40, (t) => Khit(t) * 0.16, { alpha: 1, ebene: 87 });

  // ---------- fern: Gebirge + Vulkan ----------
  const s1 = ort.schicht(10, 0.28), m1 = s1.maler({ kontur: 3, dunst: [0x8a5068, 0.45] });
  berge(m1, X0, X1, 470, 520, 0x5a4252, { seed: 7, n: 9, kontur: 3, tief: 200 });
  const s1b = ort.schicht(11, 0.34), m1b = s1b.maler({ kontur: 3.5, dunst: [0x7a4660, 0.28] });
  m1b.teil([[560, 380], [900, 1050], [1020, 1260], [1090, 1290], [1180, 1290], [1250, 1260], [1370, 1050], [1760, 380]], 0x4c3a46, { schatten: 34, glatt: 1 });
  m1b.flach([[1020, 1260], [1090, 1290], [1180, 1290], [1250, 1260], [1210, 1225], [1130, 1250], [1060, 1225]], 0xf07a30);          // Kratersee aus Lava
  const lava = s1b.maler({ kontur: 0, ohneTon: true });
  for (const [x0, x1, w] of [[1070, 960, 16], [1150, 1170, 20], [1210, 1330, 14], [1110, 1060, 10]]) lava.linie([[x0, 1240], [(x0 + x1) / 2 + 20, 900], [x1, 560], [x1 + (x1 - 1130) * 0.2, 400]], w, 0xff7a28, { alpha: 0.95 });
  ort.jeBild((t) => { lava.mesh.scale.set(1, 1, 1); });
  const lavaGlut = s1b.maler({ kontur: 0, ohneTon: true }), bmG = blendMat(ort, (t) => 0.55 + 0.45 * Math.sin(t * 2.2));
  lavaGlut.flach(ellipse(1130, 1280, 360, 210, 0, 36), 0xff9a40, { alpha: 0.22 }); lavaGlut.flach(ellipse(1130, 1290, 190, 110, 0, 30), 0xffb060, { alpha: 0.28 }); bmG.maler(lavaGlut);
  rauch(ort, ort.schicht(12, 0.34), 1130, 1330, { n: 9, groesse: 4.4, farbe: 0x6a5460, hoehe: 1300, dauer: 11, drift: 280, dunst: [0x8a5068, 0.2] });
  rauch(ort, ort.schicht(12, 0.34), 1220, 1320, { n: 5, groesse: 2.6, farbe: 0x84646c, hoehe: 800, dauer: 8, drift: 200 });
  // fernes Riesentier (Elefant) im Hintergrund: stapft sehr langsam
  const fe = ort.schicht(13, 0.4), eK = fe.knoten(); eK.position.set(60, 440, 0);
  const elefant = (s, kn, g, farbe, kw, dunst) => {
    const kp = s.knoten(kn), beine = [];
    for (const [dx, ph] of [[-0.62, 0], [-0.36, Math.PI], [0.34, Math.PI], [0.6, 0]]) {
      const bk = s.knoten(kp); bk.position.set(g * dx, g * 0.78, 0);
      const mb = s.maler({ kontur: kw, eltern: bk, dunst }); mb.teil([[-g * 0.12, 0], [g * 0.12, 0], [g * 0.1, -g * 0.78], [-g * 0.1, -g * 0.78]], dunkler(farbe, 0.08), { glatt: 1, schatten: g * 0.03, schraffur: false });
      mb.teil(ellipse(0, -g * 0.78, g * 0.14, g * 0.05, 0, 10), dunkler(farbe, 0.3), {}); beine.push([bk, ph]);
    }
    const mk = s.maler({ kontur: kw, eltern: kp, dunst });
    mk.teil(ellipse(0, g * 0.98, g * 0.9, g * 0.55, 0, 30), farbe, { schatten: g * 0.05, schraffur: false });
    mk.teil(ellipse(g * 0.92, g * 1.12, g * 0.4, g * 0.42, 0, 22), farbe, { schatten: g * 0.04, schraffur: false });           // Kopf
    mk.teil(ellipse(g * 0.7, g * 1.1, g * 0.2, g * 0.32, 0.3, 14), dunkler(farbe, 0.18), { kontur: kw * 0.8 });                // Ohr
    mk.flach(ellipse(g * 1.08, g * 1.2, g * 0.04, g * 0.04, 0, 8), 0x14101a);
    for (const sy of [-0.07, 0.1]) mk.teil([[g * 1.0, g * 0.9 + sy * g], [g * 1.5, g * 0.7 + sy * g], [g * 1.66, g * 0.88 + sy * g], [g * 1.2, g * 0.96 + sy * g]], 0xf0e6cc, { kontur: kw * 0.9, glatt: 1 }); // Stoßzähne
    const ru = s.knoten(kp); ru.position.set(g * 1.2, g * 1.0, 0);
    const mr = s.maler({ kontur: kw, eltern: ru, dunst }); mr.teil([[0, g * 0.1], [g * 0.14, 0], [g * 0.16, -g * 0.5], [g * 0.06, -g * 0.8], [-g * 0.02, -g * 0.78], [g * 0.02, -g * 0.48], [-g * 0.04, -g * 0.05]], dunkler(farbe, 0.05), { glatt: 1 });
    return { kp, beine, ru };
  };
  const E = elefant(fe, eK, 400, 0x6a5058, 3, [0x8a5068, 0.4]);
  ort.jeBild((t) => {
    for (const [bk, ph] of E.beine) bk.rotation.z = Math.sin(t * 0.7 + ph) * 0.22;
    E.kp.position.y = Math.abs(Math.sin(t * 0.7)) * 8; E.ru.rotation.z = Math.sin(t * 0.9) * 0.18;
    eK.position.x = -200 + mod(t * 9 + 700, 2600);
  });

  // ---------- Dschungel (3 Tiefen) ----------
  const s2 = ort.schicht(20, 0.5), m2 = s2.maler({ kontur: 3, dunst: [0x8a5068, 0.3] });
  huegel(m2, (x) => 480 + 80 * Math.sin(x * 0.004) + 44 * Math.sin(x * 0.011), X0, X1, 360, 0x34523c, { kontur: 3 });
  for (let i = 0; i < 22; i++) { const x = X0 + 60 + i * 175 + rz() * 70; baum(m2, x, 470 + 60 * Math.sin(x * 0.004), 250 + rz() * 150, [0x2e5a40, 0x346444, 0x285038][i % 3], { seed: i + 3, kontur: 3, stamm: 0x4a3426, amp: 6, kroneB: 0.34 }); }
  const s3 = ort.schicht(26, 0.7), m3 = s3.maler({ kontur: 3.5, dunst: [0x6a4258, 0.14] });
  huegel(m3, (x) => 440 + 34 * Math.sin(x * 0.006 + 1) + 20 * Math.sin(x * 0.015), X0, X1, 320, 0x2a4a38, { kontur: 3.5 });
  for (let i = 0; i < 13; i++) { const x = X0 + 130 + i * 290 + rz() * 90; if (i % 4 === 2) continue; baum(m3, x, 430, 330 + rz() * 220, [0x24503a, 0x2a5a40, 0x1f4634][i % 3], { seed: i * 3 + 1, kontur: 3.5, stamm: 0x44301f, amp: 9, kroneB: 0.38, dick: 0.08 }); }
  // Äffchen in den Ästen (schaukeln)
  for (const [x, y, ph] of [[-430, 700, 0], [940, 730, 2], [1760, 690, 4]]) {
    const kn = s3.knoten(); kn.position.set(x, y, 0);
    const m = s3.maler({ kontur: 2.5, eltern: kn }); m.linie([[0, 0], [0, 150]], 6, 0x5a3a24);
    m.teil(ellipse(0, -24, 20, 28, 0, 14), 0x8a5a38, { schatten: 4 }); m.kreis(0, 14, 16, 0xc89a6a, { n: 12 }); m.flach(ellipse(-5, 16, 3, 3, 0, 6), 0x14101a); m.flach(ellipse(6, 16, 3, 3, 0, 6), 0x14101a);
    m.linie([[14, -30], [40, -20], [48, 4]], 5, 0x8a5a38);
    ort.jeBild((t) => { kn.rotation.z = Math.sin(t * 1.6 + ph) * 0.35; });
  }
  // Riesenvögel
  voegel(ort, ort.schicht(5, 0.15), { n: 3, y0: 1400, y1: 2100, groesse: 120, v: 46, farbe: 0x3c2c3c, spitze: 0x1e1622, schnabel: 0xb89050, kontur: 3, seed: 5 });
  voegel(ort, ort.schicht(6, 0.2), { n: 5, y0: 1100, y1: 1700, groesse: 34, v: 70, farbe: 0x40303e, spitze: 0x1e1622, kontur: 2, seed: 9 });

  // ---------- Boden: Felsplatte mit Moos und Lava-Rissen ----------
  const s4 = ort.schicht(30, 1), m4 = s4.maler({ kontur: 3.5 });
  const kante = (x) => BO + 14 * Math.sin(x * 0.007) + 8 * Math.sin(x * 0.021 + 1);
  const bod = [[X0, -1200]]; for (let x = X0; x <= X1; x += 40) bod.push([x, kante(x)]); bod.push([X1, -1200]);
  m4.teil(bod, 0x6c5652, { kontur: 3.5, schatten: 22 });
  for (let i = 0; i < 70; i++) { const x = X0 + rz() * (X1 - X0), y = 330 - rz() * 120 * rz() - rz() * 300 * (i % 3 === 0), w = 40 + rz() * 90; m4.linie([[x, y], [x + w * 0.5, y + 8], [x + w, y + 2]], 3, i % 2 ? 0x4c3a38 : 0x82686a); }
  for (let i = 0; i < 26; i++) { const x = X0 + rz() * (X1 - X0), y = 30 + rz() * 320; m4.flach(ellipse(x, y, 40 + rz() * 70, 8 + rz() * 14, 0, 14), 0x5a4642, { art: 2 }); }
  // Lava-Risse (glühend, pulsieren)
  const s5 = ort.schicht(31, 1), lv = s5.maler({ kontur: 0, ohneTon: true }), bmL = blendMat(ort, (t) => 0.7 + 0.3 * Math.sin(t * 1.7));
  for (let i = 0; i < 14; i++) {
    let x = X0 + 100 + i * 255 + rz() * 90, y = 30 + rz() * 250; const pl = [[x, y]], ast = [];
    for (let j = 0; j < 6; j++) { x += 30 + rz() * 46; y += (rz() - 0.5) * 70; pl.push([x, y]); if (j === 2 && i % 2) ast.push([[x, y], [x + 30 + rz() * 30, y + 28 + rz() * 28], [x + 80 + rz() * 20, y + 20 + rz() * 20]]); }
    for (const [pp, w] of [[pl, 8], ...ast.map((a) => [a, 5])]) { lv.linie(pp, w + 6, 0x8a2a1c); lv.linie(pp, w, 0xe8541c); lv.linie(pp, w * 0.4, 0xffc060); }
  }
  bmL.maler(lv);
  // Hut-Felsen (flacher Stein, Oberseite = anker fels), links davon Baum mit Größenstrich
  const FX = 1180, FW = 330, FH = 104, FY = BO - 18;
  const sF = ort.schicht(33, 1), mF = sF.maler({ kontur: 4 });
  mF.teil([[FX - FW / 2 - 26, FY], [FX - FW / 2 - 8, FY + FH * 0.55], [FX - FW / 2 + 12, FY + FH], [FX + FW / 2 - 12, FY + FH + 3], [FX + FW / 2 + 12, FY + FH * 0.6], [FX + FW / 2 + 30, FY]], 0x8a7678, { kontur: 4, schatten: 14, glatt: 1 });
  mF.flach([[FX - FW / 2 + 8, FY + FH - 4], [FX + FW / 2 - 8, FY + FH - 1], [FX + FW / 2 - 24, FY + FH - 12], [FX - FW / 2 + 22, FY + FH - 14]], 0xb09ea0);   // helle Oberseite
  mF.linie([[FX - 60, FY + 30], [FX - 20, FY + 50], [FX + 30, FY + 38]], 3, 0x5a4a4c);
  const moosM = sF.maler({ kontur: 2.5 }), moosKn = sF.knoten(); moosKn.position.set(FX, FY + FH, 0);
  const mm = sF.maler({ kontur: 2.5, eltern: moosKn });
  mm.teil([[-FW / 2 + 6, 0], [-FW / 2 + 20, -26], [-FW / 4, -8], [0, -22], [FW / 4, -6], [FW / 2 - 34, -30], [FW / 2 - 8, 0]], 0x4e8a46, { glatt: 1, schatten: 6, schraffur: false });
  for (const [dx, dy, r] of [[-90, -14, 22], [-20, -18, 26], [70, -16, 24], [110, -10, 18]]) mm.kreis(dx, dy, r, 0x62a058, { ry: r * 0.6, n: 12, kontur: 2 });
  mm.teil([[-FW / 2 - 18, -FH * 0.7], [-FW / 2 + 6, -FH * 0.4], [-FW / 2 + 10, -FH], [-FW / 2 - 14, -FH * 0.95]], 0x4e8a46, { glatt: 1, kontur: 2.5 });
  mm.teil([[FW / 2 + 22, -FH * 0.5], [FW / 2 - 8, -FH * 0.2], [FW / 2 - 6, -FH * 0.95], [FW / 2 + 26, -FH * 0.9]], 0x4e8a46, { glatt: 1, kontur: 2.5 });
  void moosM;
  ort.jeBild((t) => { const k = moosK(t), g = 0.001 + k; moosKn.scale.set(Math.min(1, 0.25 + k), g, 1); });
  // Baum mit Größenstrich
  const BX = -360, sB = ort.schicht(34, 1), mB = sB.maler({ kontur: 4.5 });
  baum(mB, BX, BO - 14, 1900, 0x24503a, { seed: 77, kontur: 4.5, stamm: 0x5a3e2a, amp: 10, kroneB: 0.17, dick: 0.05, blaetter: true });
  const ky = [BO + 590, BO + 702];
  for (const [i, y] of ky.entries()) { mB.linie([[BX - 36, y], [BX + 28, y + 4]], 9, 0xe8d8b0); mB.linie([[BX - 36, y - 3], [BX + 28, y + 1]], 3, 0x3a2418); if (i === 0) mB.linie([[BX - 40, y - 14], [BX + 20, y - 11]], 3, 0x3a2418); }
  // Steine, Büsche, Farne
  const sS = ort.schicht(36, 1), mS = sS.maler({ kontur: 3.5 });
  for (let i = 0; i < 12; i++) { const x = X0 + rz() * (X1 - X0); if (Math.abs(x - FX) < 260 || Math.abs(x - BX) < 120) continue; stein(mS, x, 370 - rz() * 70, 50 + rz() * 90, 36 + rz() * 52, [0x5a4a50, 0x6a5a5e, 0x4a3c44][i % 3], { kontur: 3.5 }); }
  for (let i = 0; i < 22; i++) bueschel(mS, X0 + rz() * (X1 - X0), 350 - rz() * 60, 90 + rz() * 80, 0x2e5a40, { n: 5, kontur: 3, amp: 12 });

  // ---------- Schnee auf dem Boden (weiches Einblenden) ----------
  const sSn = ort.schicht(35, 1);
  { const pts = [[X0, -1200]]; for (let x = X0; x <= X1; x += 50) pts.push([x, kante(x) + 6 + 10 * Math.sin(x * 0.03)]); pts.push([X1, -1200]);
    schleier(ort, sSn, pts, 0xf0f0f6, (t) => Ksch(t) * 0.95, { alpha: 1 });
    const bmS = blendMat(ort, (t) => Ksch(t)), mw = sSn.maler({ kontur: 3, ohneTon: true }); bmS.maler(mw);
    for (let i = 0; i < 24; i++) { const x = X0 + rz() * (X1 - X0), y = 40 + rz() * 300; mw.teil(ellipse(x, y, 60 + rz() * 90, 12 + rz() * 12, 0, 16), 0xe2e4f0, { kontur: 2, schatten: 3, schattenFarbe: 0xb8bcd8, schraffur: false }); }
    // Schneehauben auf Felsen und Baumkrone
    schleier(ort, sSn, [[FX - FW / 2 - 12, FY + FH * 0.5], [FX - FW / 2 + 8, FY + FH], [FX + FW / 2 - 8, FY + FH + 2], [FX + FW / 2 + 14, FY + FH * 0.55], [FX + FW / 2 - 40, FY + FH * 0.25], [FX - FW / 2 + 30, FY + FH * 0.3]], 0xf6f6fa, (t) => Ksch(t) * 0.97, { alpha: 1 }); }

  // ---------- Wetter ----------
  const sR1 = ort.schicht(28, 0.8), r1 = regen(ort, sR1, { dichte: 1.6, v: 1100, laenge: 42, alpha: 0.4, seed: 3, farbe: 0xd8e2ee }); blendMat(ort, Kreg).maler(r1);
  const sR2 = ort.schicht(49, 1), r2 = regen(ort, sR2, { dichte: 1.6, v: 1500, laenge: 70, alpha: 0.55, seed: 5, farbe: 0xe4ecf6 }); blendMat(ort, Kreg).maler(r2);
  // Pfützen-Glanz bei Regen
  { const sP = ort.schicht(32, 1); for (const [x, y, rx, ry] of [[200, 300, 150, 26], [760, 210, 190, 30], [1500, 320, 160, 24], [-500, 250, 170, 28], [1950, 280, 150, 24], [-900, 330, 150, 22]]) { schleier(ort, sP, ellipse(x, y, rx, ry, 0, 26), 0x8a9ac0, (t) => Kreg(t) * 0.9, { alpha: 1 }); schleier(ort, sP, ellipse(x - rx * 0.12, y + ry * 0.2, rx * 0.7, ry * 0.5, 0, 20), 0xc0d0ec, (t) => Kreg(t) * 0.8, { alpha: 1 }); } }
  // Schnee
  flocken(ort, ort.schicht(29, 0.8), { n: 36, bereich: [X0, -100, X1, 2000], v: 18, fall: 110, groesse: 6, farbe: 0xffffff, seed: 11, k: Ksch });
  flocken(ort, ort.schicht(50, 1), { n: 34, bereich: [X0, -100, X1, 2000], v: 26, fall: 160, groesse: 9, farbe: 0xffffff, seed: 12, k: Ksch });
  flocken(ort, ort.schicht(85, 1.15), { n: 14, bereich: [X0, -100, X1, 2000], v: 34, fall: 230, groesse: 15, farbe: 0xffffff, seed: 13, k: Ksch });
  // Hitzeflimmern: dünne helle Wellenlinien über dem Boden
  { const sH = ort.schicht(37, 1), bmH = blendMat(ort, (t) => Khit(t) * 0.7), mh = sH.maler({ kontur: 0, ohneTon: true }); bmH.maler(mh);
    mh.wiege((x, y) => [10, 4, x * 0.02 + y * 0.01, 2.4]);
    for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = 410 + rz() * 280, w = 80 + rz() * 140; mh.linie([[x, y], [x + w * 0.5, y + 5], [x + w, y]], 3, 0xfff0c8, { alpha: 0.6 }); } }
  // Vulkan-Glut: Funken steigen (immer)
  flocken(ort, ort.schicht(14, 0.45), { n: 26, bereich: [700, 420, 1600, 1900], v: 20, fall: -90, groesse: 7, farbe: 0xff9a3a, form: 'funke', seed: 21, k: (t) => 0.95 - 0.5 * Kreg(t) - 0.5 * Ksch(t) });
  flocken(ort, ort.schicht(84, 1.12), { n: 12, bereich: [X0, 0, X1, 1800], v: 30, fall: -60, groesse: 8, farbe: 0xffb060, form: 'funke', seed: 22, k: (t) => 0.9 - 0.7 * Kreg(t) - 0.7 * Ksch(t) });
  // Nebel am Boden (Morgen)
  { const sN = ort.schicht(27, 0.75), bmN = blendMat(ort, (t) => (morgen ? 0.55 : 0.28) + 0.1 * Math.sin(t * 0.3)), mn = sN.maler({ kontur: 0, ohneTon: true }); bmN.maler(mn);
    mn.wiege((x) => [60, 0, x * 0.002, 0.25]);
    for (let i = 0; i < 18; i++) { const x = X0 + i * 200 + rz() * 80, y = 440 + rz() * 100; mn.flach(ellipse(x, y, 260 + rz() * 160, 34 + rz() * 28, 0, 24), morgen ? 0xf6d8c0 : 0xd8a8a0, { alpha: 0.12 }); } }

  // ---------- Vordergrund ----------
  const s84 = ort.schicht(84, 1.1), m84 = s84.maler({ kontur: 4.5 });
  for (let i = 0; i < 10; i++) bueschel(m84, X0 + rz() * (X1 - X0), -90 + rz() * 100, 100 + rz() * 70, 0x1f4634, { n: 5, kontur: 3.5, amp: 13 });
  for (let i = 0; i < 6; i++) { const x = X0 + 100 + i * 560 + rz() * 200; m84.teil(blattForm(x, -110, 190, 30, 1.2 + rz() * 0.5), 0x1d4230, { kontur: 4 }); m84.teil(blattForm(x + 10, -110, 160, 26, 1.9 + rz() * 0.4), 0x26543a, { kontur: 4 }); }
  // Lichtflecken (nur klar/Morgen)
  { const sL = ort.schicht(40, 1), bmLf = blendMat(ort, (t) => k01(1 - Kreg(t) - Ksch(t)) * 0.5), ml = sL.maler({ kontur: 0, ohneTon: true }); bmLf.maler(ml);
    ml.wiege((x) => [24, 0, x * 0.01, 0.35]);
    for (let i = 0; i < 16; i++) ml.flach(ellipse(X0 + rz() * (X1 - X0), 40 + rz() * 330, 40 + rz() * 70, 10 + rz() * 14, 0, 16), 0xffe0a0, { alpha: 0.18 }); }

  return ort.fertig({
    mitte: [540, BO], links: [200, BO], rechts: [900, BO], lichtung: [620, BO],
    fels: [FX, FY + FH], hut: [FX, FY + FH], felsLinks: [FX - 260, BO], felsRechts: [FX + 280, BO],
    baum: [BX, BO], kerbe1: [BX, ky[0]], kerbe2: [BX, ky[1]],
    elefant: [1500, BO], vulkan: [1130, 1330], monsterWeit: [60, 440],
  }, { jahreszeit: zustand, felsHoehe: FH, felsBreite: FW });
}
